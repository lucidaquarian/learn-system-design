'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { and, eq } from 'drizzle-orm';
import { MAX_RUBRIC_SCORE, checkRubricScores, type Track } from '@course/content-schema';
import { getLesson } from '@course/content';
import { getCurrentUserId } from './auth';
import { getDb } from './db';
import { exerciseSubmissions, lessonProgress, placements, quizAttempts } from './db/schema';
import { scorePlacement } from './placement';
import { THEME_COOKIE, TRACK_COOKIE } from './learner';

const YEAR = 60 * 60 * 24 * 365;

export async function setThemeAction(mode: 'light' | 'dark'): Promise<void> {
  (await cookies()).set(THEME_COOKIE, mode, { path: '/', maxAge: YEAR, sameSite: 'lax' });
  revalidatePath('/', 'layout');
}

/** Records placement. Anonymous learners get the cookie only. */
export async function savePlacementAction(
  answers: Record<string, string>,
  manualTrack?: Track,
): Promise<{ track: Track; score: number }> {
  const scored = scorePlacement(answers);
  const track = manualTrack ?? scored.track;

  (await cookies()).set(TRACK_COOKIE, track, { path: '/', maxAge: YEAR, sameSite: 'lax' });

  const userId = await getCurrentUserId();
  const db = getDb();
  if (userId && db) {
    await db
      .insert(placements)
      .values({ userId, track, override: manualTrack ? 1 : 0 })
      .onConflictDoUpdate({
        target: placements.userId,
        set: { track, override: manualTrack ? 1 : 0, placedAt: new Date() },
      });
  }

  revalidatePath('/', 'layout');
  return { track, score: scored.score };
}

export async function setTrackAction(track: Track): Promise<void> {
  await savePlacementAction({}, track);
}

/**
 * Progress ping from the video player. `secondsWatched` only ever moves
 * forward, so scrubbing backwards does not lose credit.
 */
export async function recordProgressAction(
  slug: string,
  secondsWatched: number,
  completed: boolean,
): Promise<void> {
  const userId = await getCurrentUserId();
  const db = getDb();
  if (!userId || !db) return;

  const existing = (
    await db
      .select()
      .from(lessonProgress)
      .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.slug, slug)))
      .limit(1)
  ).at(0);

  const seconds = Math.max(Math.round(secondsWatched), existing?.secondsWatched ?? 0);
  const status = completed ? 'completed' : 'in_progress';

  if (existing) {
    if (existing.status === 'completed' && !completed) return;
    await db
      .update(lessonProgress)
      .set({
        secondsWatched: seconds,
        status,
        completedAt: completed ? new Date() : existing.completedAt,
        updatedAt: new Date(),
      })
      .where(eq(lessonProgress.id, existing.id));
  } else {
    await db.insert(lessonProgress).values({
      userId,
      slug,
      secondsWatched: seconds,
      status,
      completedAt: completed ? new Date() : null,
    });
  }
  revalidatePath(`/learn/${slug}`);
}

export interface QuizResult {
  score: number;
  total: number;
  /** questionId -> whether the chosen option was correct. */
  correctness: Record<string, boolean>;
}

/** Grades server-side: the answer key never reaches the browser. */
export async function submitQuizAction(
  slug: string,
  answers: Record<string, string>,
): Promise<QuizResult> {
  const lesson = getLesson(slug);
  if (!lesson) throw new Error(`unknown lesson "${slug}"`);

  const correctness: Record<string, boolean> = {};
  let score = 0;
  for (const question of lesson.quiz) {
    const correct = answers[question.id] === question.correct_option_id;
    correctness[question.id] = correct;
    if (correct) score += 1;
  }

  const userId = await getCurrentUserId();
  const db = getDb();
  if (userId && db) {
    await db.insert(quizAttempts).values({
      userId,
      quizId: lesson.frontmatter.quiz,
      answers,
      score,
    });
  }

  return { score, total: lesson.quiz.length, correctness };
}

/**
 * Stores an exercise submission. The text is saved on its own: the learner
 * scores it against the rubric in a second step, once they have written it, so
 * the row starts with `rubricScores: null` and is filled in by
 * `saveSelfAssessmentAction`.
 *
 * TODO(grading): grading the answer with a model is the eventual intent. It
 * would write the same `rubricScores` map this action's self-assessment
 * counterpart writes — criterion name to 0-3, validated by `checkRubricScores`
 * — so the interface stays fixed and only the producer changes. It is not
 * wired up here, and is not faked: an invented score would be worse than no
 * score at all.
 */
export async function submitExerciseAction(
  slug: string,
  body: string,
): Promise<{ stored: boolean; message: string; submissionId: string | null }> {
  const userId = await getCurrentUserId();
  const db = getDb();
  if (!userId || !db) {
    return {
      stored: false,
      submissionId: null,
      message:
        'Sign in with a database configured to save submissions. Your text stays on this page for now.',
    };
  }
  const [row] = await db
    .insert(exerciseSubmissions)
    .values({ userId, slug, body, rubricScores: null })
    .returning({ id: exerciseSubmissions.id });
  revalidatePath(`/learn/${slug}`);
  return {
    stored: true,
    submissionId: row?.id ?? null,
    message: 'Saved. Now score it yourself against the rubric.',
  };
}

export interface SelfAssessmentResult {
  /** The learner's own total, 0-15. Null when the scores did not validate. */
  total: number | null;
  max: number;
  /** Whether the scores reached the database, as opposed to only being totalled. */
  saved: boolean;
  message: string;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Records the learner's own scoring of their answer against the lesson's
 * rubric — not a grade. Judging your own design against a stated bar is part of
 * the staff-level skill the exercise is practising, which is why the rubric is
 * on screen before they write.
 *
 * Validated against that lesson's own criterion names: the scores arrive from a
 * browser, so the names, the count and the 0-3 range are all checked here
 * rather than trusted.
 */
export async function saveSelfAssessmentAction(
  slug: string,
  scores: Record<string, unknown>,
  submissionId: string | null,
): Promise<SelfAssessmentResult> {
  const lesson = getLesson(slug);
  if (!lesson) throw new Error(`unknown lesson "${slug}"`);
  if (!lesson.exercise) throw new Error(`lesson "${slug}" has no exercise`);

  const check = checkRubricScores(lesson.exercise.rubric, scores);
  if (!check.ok) {
    return {
      total: null,
      max: MAX_RUBRIC_SCORE,
      saved: false,
      message: `Those scores do not match this lesson's rubric: ${check.problems.join('; ')}.`,
    };
  }

  // Totalled either way: the scoring is worth doing whether or not it persists.
  const notSaved = (reason: string): SelfAssessmentResult => ({
    total: check.total,
    max: MAX_RUBRIC_SCORE,
    saved: false,
    message: `Scored, but not saved — ${reason} This is your own reading of your answer, not a grade.`,
  });

  const userId = await getCurrentUserId();
  const db = getDb();
  if (!userId || !db) return notSaved('sign in with a database configured to keep it.');
  if (!submissionId || !UUID.test(submissionId)) {
    return notSaved('submit your answer first, then score it.');
  }

  const updated = await db
    .update(exerciseSubmissions)
    .set({ rubricScores: check.scores })
    .where(and(eq(exerciseSubmissions.id, submissionId), eq(exerciseSubmissions.userId, userId)))
    .returning({ id: exerciseSubmissions.id });

  // No row means the id is not this learner's submission: nothing was written,
  // and saying "saved" would be the readout disagreeing with the database.
  if (updated.length === 0) {
    return notSaved('that submission is no longer there. Submit your answer again, then score it.');
  }

  revalidatePath(`/learn/${slug}`);
  return {
    total: check.total,
    max: MAX_RUBRIC_SCORE,
    saved: true,
    message: 'Self-assessment saved. This is your own reading of your answer, not a grade.',
  };
}

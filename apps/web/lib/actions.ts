'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { and, eq } from 'drizzle-orm';
import type { Track } from '@course/content-schema';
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
 * Stores an exercise submission unscored.
 *
 * TODO(grading): production grading runs the rubric through a model and writes
 * `rubricScores`. The interface is deliberately fixed here — criterion name to
 * 0-3 — so swapping the stub for a real grader touches nothing else.
 */
export async function submitExerciseAction(
  slug: string,
  body: string,
): Promise<{ stored: boolean; message: string }> {
  const userId = await getCurrentUserId();
  const db = getDb();
  if (!userId || !db) {
    return {
      stored: false,
      message:
        'Sign in with a database configured to save submissions. Your text stays on this page for now.',
    };
  }
  await db.insert(exerciseSubmissions).values({ userId, slug, body, rubricScores: null });
  revalidatePath(`/learn/${slug}`);
  return { stored: true, message: 'Submitted. Rubric grading is not wired up yet.' };
}

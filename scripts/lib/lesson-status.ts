import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  MIN_QUIZ_QUESTIONS,
  RUBRIC_CRITERIA_COUNT,
  VIDEO_SECONDS,
  isCapstoneModule,
  normalizeTerm,
  wordBoundsFor,
  type WidgetId,
} from '@course/content-schema';
import {
  countScriptWords,
  loadExercise,
  loadQuiz,
  widgetsUsedInBody,
  type LoadedLesson,
  type MergedGlossary,
} from '@course/content';
import { COMPOSITIONS_DIR, VIDEO_OUT_DIR, repoPath } from './paths';

/** One Definition-of-Done clause, evaluated for one lesson. */
export interface Check {
  id:
    | 'script'
    | 'composition'
    | 'widgets'
    | 'quiz'
    | 'exercise'
    | 'links'
    | 'pending-links'
    | 'video';
  label: string;
  ok: boolean;
  /** Why it failed, or a note when it passed. */
  detail: string;
  /** Non-blocking: reported as a warning rather than an error. */
  advisory?: boolean;
}

export interface LessonStatus {
  slug: string;
  module: string;
  checks: Check[];
  done: boolean;
}

export interface StatusContext {
  glossary: MergedGlossary;
  /** Lessons that actually exist on disk. */
  knownSlugs: Set<string>;
  /** Every slug in the Appendix, written or not. */
  plannedSlugs: Set<string>;
  /** Every id in the widget catalog. */
  catalog: Set<string>;
  /** Catalog widgets that are still placeholders. */
  stubWidgets: Set<string>;
  /** When true, a missing MP4 fails instead of warning. */
  requireVideo: boolean;
}

/** Reads cue timings out of narration.ts by pattern, without bundling React. */
export function narrationTiming(slug: string): { seconds: number; errors: string[] } | null {
  const file = join(COMPOSITIONS_DIR, slug, 'narration.ts');
  if (!existsSync(file)) return null;

  const cues = [
    ...readFileSync(file, 'utf8').matchAll(/\{\s*from:\s*([\d.]+)\s*,\s*to:\s*([\d.]+)\s*,/g),
  ].map((m) => ({ from: Number(m[1]), to: Number(m[2]) }));

  if (cues.length === 0) return { seconds: 0, errors: ['narration.ts declares no cues'] };

  const errors: string[] = [];
  cues.forEach((cue, i) => {
    if (cue.to <= cue.from) errors.push(`cue ${i} ends at or before it starts`);
    const previous = cues[i - 1];
    if (previous && cue.from < previous.to) errors.push(`cue ${i} overlaps cue ${i - 1}`);
  });
  return { seconds: Math.max(...cues.map((c) => c.to)), errors };
}

/**
 * Evaluates every mechanically checkable clause of the Definition of Done for
 * one lesson. `pnpm validate` turns failures into errors; `pnpm gen:progress`
 * turns them into checkboxes. One implementation, so the two can never disagree
 * about whether a lesson is finished.
 */
export function evaluateLesson(lesson: LoadedLesson, context: StatusContext): LessonStatus {
  const fm = lesson.frontmatter;
  const checks: Check[] = [];

  // --- script ---------------------------------------------------------------
  const words = countScriptWords(lesson.body);
  const bounds = wordBoundsFor(fm);
  const scriptOk = words >= bounds.min && words <= bounds.max;
  checks.push({
    id: 'script',
    label: 'MDX script within word bounds',
    ok: scriptOk,
    detail: scriptOk
      ? `${words} words`
      : `${words} words; ${isCapstoneModule(fm.module) ? 'capstone' : fm.layer} lessons need ${bounds.min}-${bounds.max}`,
  });

  // --- composition + narration ---------------------------------------------
  const compositionFile = join(COMPOSITIONS_DIR, fm.video, 'index.tsx');
  const timing = narrationTiming(fm.video);
  const compositionProblems: string[] = [];
  if (!existsSync(compositionFile)) {
    compositionProblems.push(`no composition at ${repoPath(compositionFile)}`);
  }
  if (!timing) {
    compositionProblems.push(
      `no narration at ${repoPath(join(COMPOSITIONS_DIR, fm.video, 'narration.ts'))}`,
    );
  } else {
    compositionProblems.push(...timing.errors);
    if (timing.seconds < VIDEO_SECONDS.min || timing.seconds > VIDEO_SECONDS.max) {
      compositionProblems.push(
        `narration runs ${timing.seconds.toFixed(1)}s; videos must be ${VIDEO_SECONDS.min}-${VIDEO_SECONDS.max}s`,
      );
    }
  }
  checks.push({
    id: 'composition',
    label: 'Remotion composition with timed captions',
    ok: compositionProblems.length === 0,
    detail:
      compositionProblems.length === 0
        ? `${timing?.seconds.toFixed(1)}s`
        : compositionProblems.join('; '),
  });

  // --- widgets --------------------------------------------------------------
  const used = widgetsUsedInBody(lesson.body);
  const widgetProblems: string[] = [];
  for (const widget of fm.widgets) {
    if (!used.has(widget)) widgetProblems.push(`"${widget}" declared but not embedded in the MDX`);
  }
  for (const name of used) {
    if (context.catalog.has(name) && !fm.widgets.includes(name as WidgetId)) {
      widgetProblems.push(`"${name}" is embedded but not declared in frontmatter`);
    }
  }
  const stillStubs = fm.widgets.filter((w) => context.stubWidgets.has(w));
  checks.push({
    id: 'widgets',
    label: 'Declared widgets exist and are embedded',
    ok: widgetProblems.length === 0,
    detail:
      widgetProblems.length > 0
        ? widgetProblems.join('; ')
        : fm.widgets.length === 0
          ? 'none declared'
          : `${fm.widgets.join(', ')}${stillStubs.length ? ` (stubs: ${stillStubs.join(', ')})` : ''}`,
  });

  // --- quiz -----------------------------------------------------------------
  let quizDetail: string;
  let quizOk = false;
  try {
    const quiz = loadQuiz(fm.quiz);
    const ids = quiz.map((q) => q.id);
    if (new Set(ids).size !== ids.length) {
      quizDetail = 'duplicate question ids';
    } else if (quiz.length < MIN_QUIZ_QUESTIONS) {
      quizDetail = `${quiz.length} questions; ${MIN_QUIZ_QUESTIONS} is the minimum`;
    } else {
      quizOk = true;
      quizDetail = `${quiz.length} questions`;
    }
  } catch (error) {
    quizDetail = (error as Error).message;
  }
  checks.push({
    id: 'quiz',
    label: 'Quiz with 5+ questions and explanations',
    ok: quizOk,
    detail: quizDetail,
  });

  // --- exercise -------------------------------------------------------------
  if (fm.tracks.includes('staff')) {
    let exerciseOk = false;
    let exerciseDetail: string;
    try {
      const exercise = loadExercise(fm.exercise ?? '');
      exerciseOk = exercise.rubric.length === RUBRIC_CRITERIA_COUNT;
      exerciseDetail = exerciseOk
        ? `${exercise.rubric.length} rubric criteria`
        : `rubric has ${exercise.rubric.length} criteria; exactly ${RUBRIC_CRITERIA_COUNT} required`;
    } catch (error) {
      exerciseDetail = (error as Error).message;
    }
    checks.push({
      id: 'exercise',
      label: 'Staff exercise with a 5-criterion rubric',
      ok: exerciseOk,
      detail: exerciseDetail,
    });
  }

  // --- link graph and glossary ---------------------------------------------
  const linkProblems: string[] = [];
  const pending: string[] = [];

  // A link to a lesson the Appendix plans but nobody has written yet is a
  // normal state during a module-by-module build: the course is one graph
  // assembled in pieces. It is reported, but it does not fail the lesson. A
  // link to a slug that is in neither place is a typo and does fail.
  const checkLink = (kind: string, slug: string) => {
    if (context.knownSlugs.has(slug)) return;
    if (context.plannedSlugs.has(slug))
      pending.push(`${kind} "${slug}" is planned but not written yet`);
    else linkProblems.push(`${kind} "${slug}" is in neither the content tree nor the Appendix`);
  };

  for (const slug of fm.prerequisites) checkLink('prerequisite', slug);
  for (const slug of fm.go_deeper) checkLink('go_deeper', slug);
  for (const term of fm.glossary_terms) {
    if (!context.glossary.terms.has(normalizeTerm(term))) {
      linkProblems.push(`glossary term "${term}" is not defined`);
    }
  }
  checks.push({
    id: 'links',
    label: 'Prerequisites, go-deeper, and glossary terms resolve',
    ok: linkProblems.length === 0,
    detail:
      linkProblems.length > 0
        ? linkProblems.join('; ')
        : pending.length > 0
          ? `all defined; ${pending.join('; ')}`
          : 'all resolve',
  });
  if (linkProblems.length === 0 && pending.length > 0) {
    checks.push({
      id: 'pending-links',
      label: 'Links to lessons not yet written',
      ok: false,
      advisory: true,
      detail: pending.join('; '),
    });
  }

  // --- rendered video -------------------------------------------------------
  const videoFile = join(VIDEO_OUT_DIR, `${fm.video}.mp4`);
  const posterFile = join(VIDEO_OUT_DIR, `${fm.video}.jpg`);
  const videoExists = existsSync(videoFile);
  const posterExists = existsSync(posterFile);
  const tooSmall = videoExists && statSync(videoFile).size < 10_000;
  checks.push({
    id: 'video',
    label: 'MP4 and poster rendered into apps/web/public/videos',
    ok: videoExists && posterExists && !tooSmall,
    advisory: !context.requireVideo && !videoExists,
    detail: tooSmall
      ? `${repoPath(videoFile)} is suspiciously small`
      : videoExists && !posterExists
        ? `${repoPath(posterFile)} is missing - re-run \`pnpm render ${fm.slug}\``
        : videoExists
          ? `${(statSync(videoFile).size / 1_000_000).toFixed(2)} MB`
          : `not rendered - run \`pnpm render ${fm.slug}\``,
  });

  return {
    slug: fm.slug,
    module: fm.module,
    checks,
    done: checks.every((check) => check.ok || check.advisory),
  };
}

export const unresolvedWidgets = (
  declared: readonly WidgetId[],
  stubs: ReadonlySet<string>,
): WidgetId[] => declared.filter((widget) => stubs.has(widget));

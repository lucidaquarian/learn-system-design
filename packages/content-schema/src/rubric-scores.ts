import { z } from 'zod';
import { RUBRIC_LEVELS, type RubricCriterion } from './exercise';

/**
 * One score per rubric criterion: criterion name -> the level awarded, 0-3.
 *
 * This is the shape stored in `exercise_submissions.rubric_scores`. It is
 * deliberately the same whoever produced it — the learner scoring their own
 * answer today, a model grader later — so that path can change without the
 * column, the reader or this validator changing with it.
 */
export type RubricScores = Record<string, number>;

const LOWEST = Math.min(...RUBRIC_LEVELS);
const HIGHEST = Math.max(...RUBRIC_LEVELS);

/**
 * The schema for one lesson's scores: exactly that rubric's criterion names,
 * each a whole number in range. Strict, because a name the rubric does not
 * have means the two sides disagree about what was being scored, which is
 * worse than a missing score.
 */
export function rubricScoresSchema(rubric: RubricCriterion[]): z.ZodType<RubricScores> {
  const level = z
    .number({ invalid_type_error: `must be a whole number from ${LOWEST} to ${HIGHEST}` })
    .int(`must be a whole number from ${LOWEST} to ${HIGHEST}`)
    .min(LOWEST, `must be at least ${LOWEST}`)
    .max(HIGHEST, `must be at most ${HIGHEST}`);

  return z.object(Object.fromEntries(rubric.map((criterion) => [criterion.name, level]))).strict();
}

export type RubricScoresCheck =
  { ok: true; scores: RubricScores; total: number } | { ok: false; problems: string[] };

/** Sums a self-assessment. Out of `MAX_RUBRIC_SCORE`. */
export function totalRubricScore(scores: RubricScores): number {
  return Object.values(scores).reduce((sum, score) => sum + score, 0);
}

function describeIssue(issue: z.ZodIssue): string {
  if (issue.code === 'unrecognized_keys') {
    const keys = issue.keys.map((key) => `"${key}"`).join(', ');
    return issue.keys.length > 1
      ? `${keys} are not criteria on this rubric`
      : `${keys} is not a criterion on this rubric`;
  }
  const name = issue.path.join('.') || '(root)';
  if (issue.code === 'invalid_type' && issue.received === 'undefined') {
    return `"${name}" has no score`;
  }
  return `"${name}" ${issue.message}`;
}

/**
 * Validates scores against the rubric they claim to be for, and totals them.
 *
 * Returns problems rather than throwing: these arrive from a browser, where a
 * wrong payload is an answer to give back, not a crash.
 */
export function checkRubricScores(rubric: RubricCriterion[], input: unknown): RubricScoresCheck {
  const names = rubric.map((criterion) => criterion.name);
  const duplicate = names.find((name, index) => names.indexOf(name) !== index);
  if (duplicate !== undefined) {
    // Two criteria with one name cannot both be scored in a name-keyed map.
    return { ok: false, problems: [`the rubric has two criteria named "${duplicate}"`] };
  }

  const result = rubricScoresSchema(rubric).safeParse(input);
  if (!result.success) {
    return { ok: false, problems: result.error.issues.map(describeIssue) };
  }
  return { ok: true, scores: result.data, total: totalRubricScore(result.data) };
}

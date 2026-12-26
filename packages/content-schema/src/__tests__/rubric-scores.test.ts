import { describe, expect, it } from 'vitest';
import { MAX_RUBRIC_SCORE, type RubricCriterion } from '../exercise';
import { checkRubricScores, totalRubricScore } from '../rubric-scores';

const levels = {
  0: 'Nothing of the sort is attempted here.',
  1: 'Attempted, but the reasoning is missing.',
  2: 'Done, with the reasoning stated.',
  3: 'Also names the strongest objection to it.',
};

const rubric: RubricCriterion[] = [
  'Requirements and assumptions',
  'Data model and access pattern',
  'Estimation',
  'Failure handling',
  'Communication',
].map((name) => ({ name, levels }));

/** A complete, in-range self-assessment: the baseline each case varies from. */
const validScores = {
  'Requirements and assumptions': 2,
  'Data model and access pattern': 3,
  Estimation: 1,
  'Failure handling': 2,
  Communication: 0,
};

describe('checkRubricScores', () => {
  it('accepts one in-range score per criterion and totals them', () => {
    const result = checkRubricScores(rubric, validScores);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.total).toBe(8);
      expect(result.scores).toEqual(validScores);
    }
  });

  it('accepts the extremes of the scale', () => {
    const allThrees = Object.fromEntries(rubric.map((c) => [c.name, 3]));
    const allZeroes = Object.fromEntries(rubric.map((c) => [c.name, 0]));
    expect(checkRubricScores(rubric, allThrees)).toMatchObject({
      ok: true,
      total: MAX_RUBRIC_SCORE,
    });
    expect(checkRubricScores(rubric, allZeroes)).toMatchObject({ ok: true, total: 0 });
  });

  it('rejects a criterion name the rubric does not have', () => {
    const { Estimation: _dropped, ...rest } = validScores;
    const result = checkRubricScores(rubric, { ...rest, 'Estimation skills': 3 });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.problems.join('\n')).toContain('"Estimation skills" is not a criterion');
    }
  });

  it('rejects a score above the top level', () => {
    const result = checkRubricScores(rubric, { ...validScores, Estimation: 4 });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.problems.join('\n')).toContain('"Estimation" must be at most 3');
    }
  });

  it('rejects a negative score', () => {
    const result = checkRubricScores(rubric, { ...validScores, Communication: -1 });
    expect(result.ok).toBe(false);
  });

  it('rejects a missing criterion', () => {
    const { 'Failure handling': _dropped, ...fourScores } = validScores;
    const result = checkRubricScores(rubric, fourScores);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.problems.join('\n')).toContain('"Failure handling" has no score');
    }
  });

  it('rejects a non-integer score', () => {
    const result = checkRubricScores(rubric, { ...validScores, Estimation: 2.5 });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.problems.join('\n')).toContain('whole number');
    }
  });

  it('rejects a score that is a numeric string', () => {
    const result = checkRubricScores(rubric, { ...validScores, Estimation: '2' });
    expect(result.ok).toBe(false);
  });

  it('rejects anything that is not an object of scores', () => {
    for (const input of [null, undefined, 7, 'all threes', [2, 3, 1, 2, 0]]) {
      expect(checkRubricScores(rubric, input).ok, String(input)).toBe(false);
    }
  });

  it('reports a rubric whose criteria share a name rather than scoring four of five', () => {
    const clashing = [...rubric.slice(0, 4), { name: 'Estimation', levels }];
    const result = checkRubricScores(clashing, validScores);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.problems[0]).toContain('two criteria named "Estimation"');
    }
  });
});

describe('totalRubricScore', () => {
  it('tops out at the maximum the rubric allows', () => {
    expect(totalRubricScore(Object.fromEntries(rubric.map((c) => [c.name, 3])))).toBe(
      MAX_RUBRIC_SCORE,
    );
  });
});

import { describe, expect, it } from 'vitest';
import { lessonFrontmatterSchema, wordBoundsFor } from '../lesson';
import { quizSchema } from '../quiz';

const base = {
  slug: 'consistent-hashing',
  title: 'Consistent Hashing',
  module: 'm2-storage-fundamentals',
  order: 5,
  layer: 'core',
  tracks: ['core', 'staff'],
  duration_minutes: 9,
  prerequisites: ['sharding'],
  go_deeper: ['rebalancing-at-scale'],
  video: 'consistent-hashing',
  widgets: ['ConsistentHashRing'],
  quiz: 'consistent-hashing.quiz.json',
  exercise: 'consistent-hashing.exercise.md',
  glossary_terms: ['hash ring'],
  summary:
    'Why adding a server to a hash-based cluster moves almost every key, and how the ring fixes it.',
};

describe('lessonFrontmatterSchema', () => {
  it('accepts a well-formed lesson', () => {
    expect(lessonFrontmatterSchema.parse(base).slug).toBe('consistent-hashing');
  });

  it('requires the composition id to equal the slug', () => {
    const result = lessonFrontmatterSchema.safeParse({ ...base, video: 'something-else' });
    expect(result.success).toBe(false);
  });

  it('requires an exercise for staff-track lessons', () => {
    const { exercise: _exercise, ...withoutExercise } = base;
    const result = lessonFrontmatterSchema.safeParse(withoutExercise);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.message.includes('staff track'))).toBe(true);
    }
  });

  it('allows a core-only lesson with no exercise', () => {
    const { exercise: _exercise, ...rest } = base;
    const result = lessonFrontmatterSchema.safeParse({ ...rest, tracks: ['core'] });
    expect(result.success).toBe(true);
  });

  it('rejects unknown widgets', () => {
    expect(lessonFrontmatterSchema.safeParse({ ...base, widgets: ['NotAWidget'] }).success).toBe(
      false,
    );
  });

  it('rejects a lesson that is its own prerequisite', () => {
    const result = lessonFrontmatterSchema.safeParse({
      ...base,
      prerequisites: ['consistent-hashing'],
    });
    expect(result.success).toBe(false);
  });
});

describe('wordBoundsFor', () => {
  it('gives depth lessons a longer budget than core lessons', () => {
    expect(
      wordBoundsFor({ layer: 'depth', module: 'm2-storage-fundamentals' }).max,
    ).toBeGreaterThan(wordBoundsFor({ layer: 'core', module: 'm2-storage-fundamentals' }).max);
  });

  it('gives capstones the widest budget regardless of layer', () => {
    expect(wordBoundsFor({ layer: 'core', module: 'm9-capstones' }).max).toBe(3200);
  });
});

describe('quizSchema', () => {
  const question = {
    id: 'q1',
    prompt: 'What does a virtual node do for load distribution?',
    options: [
      { id: 'a', text: 'Nothing measurable' },
      { id: 'b', text: 'Spreads each physical node across many ring positions' },
      { id: 'c', text: 'Removes the need for replication' },
    ],
    correct_option_id: 'b',
    explanation:
      'Each physical node owns many small arcs instead of one large one, which evens out the share of the keyspace it holds.',
  };

  it('requires at least five questions', () => {
    const four = Array.from({ length: 4 }, (_, i) => ({ ...question, id: `q${i}` }));
    expect(quizSchema.safeParse(four).success).toBe(false);
  });

  it('rejects a correct_option_id that is not one of the options', () => {
    const five = Array.from({ length: 5 }, (_, i) => ({ ...question, id: `q${i}` }));
    five[0] = { ...question, correct_option_id: 'z' };
    expect(quizSchema.safeParse(five).success).toBe(false);
  });
});

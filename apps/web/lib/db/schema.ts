import {
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

export const trackEnum = pgEnum('track', ['foundations', 'core', 'staff']);
export const progressStatusEnum = pgEnum('progress_status', [
  'not_started',
  'in_progress',
  'completed',
]);

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  name: text('name'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

/**
 * A learner's track. `override` records that the learner chose this themselves
 * rather than accepting the diagnostic's answer, so re-running placement never
 * silently overwrites a deliberate choice.
 */
export const placements = pgTable(
  'placements',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    track: trackEnum('track').notNull(),
    placedAt: timestamp('placed_at', { withTimezone: true }).notNull().defaultNow(),
    override: integer('override').notNull().default(0),
  },
  (table) => [uniqueIndex('placements_user_idx').on(table.userId)],
);

export const lessonProgress = pgTable(
  'lesson_progress',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    slug: text('slug').notNull(),
    status: progressStatusEnum('status').notNull().default('not_started'),
    secondsWatched: integer('seconds_watched').notNull().default(0),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('lesson_progress_user_slug_idx').on(table.userId, table.slug),
    index('lesson_progress_slug_idx').on(table.slug),
  ],
);

export const quizAttempts = pgTable(
  'quiz_attempts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    quizId: text('quiz_id').notNull(),
    /** questionId -> chosen option id. */
    answers: jsonb('answers').notNull(),
    score: integer('score').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('quiz_attempts_user_quiz_idx').on(table.userId, table.quizId)],
);

export const exerciseSubmissions = pgTable(
  'exercise_submissions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    slug: text('slug').notNull(),
    body: text('body').notNull(),
    /**
     * criterionName -> 0..3. Today the learner's own scoring of their answer
     * against the lesson's rubric, written by `saveSelfAssessmentAction` once
     * they have submitted; null until then. A model grader would write the same
     * shape — see the TODO in `lib/actions.ts`.
     */
    rubricScores: jsonb('rubric_scores'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('exercise_submissions_user_slug_idx').on(table.userId, table.slug)],
);

export type User = typeof users.$inferSelect;
export type Placement = typeof placements.$inferSelect;
export type LessonProgressRow = typeof lessonProgress.$inferSelect;
export type QuizAttempt = typeof quizAttempts.$inferSelect;
export type ExerciseSubmission = typeof exerciseSubmissions.$inferSelect;

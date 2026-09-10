import { z } from 'zod';

export const quizOptionSchema = z
  .object({
    id: z.string().regex(/^[a-e]$/, 'option ids are single letters a-e'),
    text: z.string().min(1).max(400),
  })
  .strict();

export const quizQuestionSchema = z
  .object({
    id: z.string().min(1).max(64),
    prompt: z.string().min(10).max(600),
    options: z.array(quizOptionSchema).min(3).max(5),
    correct_option_id: z.string().min(1),
    explanation: z.string().min(20).max(900),
  })
  .strict()
  .superRefine((q, ctx) => {
    const ids = q.options.map((o) => o.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['options'],
        message: 'duplicate option ids',
      });
    }
    if (!ids.includes(q.correct_option_id)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['correct_option_id'],
        message: `"${q.correct_option_id}" is not one of the option ids (${ids.join(', ')})`,
      });
    }
  });

export const MIN_QUIZ_QUESTIONS = 5;

export const quizSchema = z.array(quizQuestionSchema).min(MIN_QUIZ_QUESTIONS);

export type QuizOption = z.infer<typeof quizOptionSchema>;
export type QuizQuestion = z.infer<typeof quizQuestionSchema>;
export type Quiz = z.infer<typeof quizSchema>;

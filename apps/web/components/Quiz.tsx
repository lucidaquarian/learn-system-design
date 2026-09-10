'use client';

import { useState, useTransition } from 'react';
import type { Quiz as QuizData } from '@course/content-schema';
import { submitQuizAction, type QuizResult } from '@/lib/actions';

/**
 * The answer key stays on the server: options are rendered without their
 * correctness, grading happens in a server action, and explanations only
 * arrive with the result.
 */
export function Quiz({ slug, questions }: { slug: string; questions: QuizData }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [pending, startTransition] = useTransition();

  const answered = questions.filter((q) => answers[q.id]).length;
  const complete = answered === questions.length;

  return (
    <section id="quiz" className="mt-14 scroll-mt-20">
      <h2 className="text-2xl font-bold">Check your understanding</h2>
      <p className="mt-1 text-sm text-[var(--dk-text-muted)]">
        {questions.length} questions. {answered} answered.
      </p>

      <ol className="mt-6 space-y-6">
        {questions.map((question, index) => {
          const chosen = answers[question.id];
          const verdict = result?.correctness[question.id];
          return (
            <li
              key={question.id}
              className="rounded-xl border border-[var(--dk-border)] bg-[var(--dk-surface)] p-5"
            >
              <p className="font-semibold">
                <span className="mr-2 text-[var(--dk-text-muted)]">{index + 1}.</span>
                {question.prompt}
              </p>
              <div className="mt-3 space-y-2">
                {question.options.map((option) => {
                  const selected = chosen === option.id;
                  const isCorrectChoice = result && option.id === question.correct_option_id;
                  return (
                    <label
                      key={option.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm transition-colors ${
                        isCorrectChoice
                          ? 'border-[var(--dk-ok)] bg-[var(--dk-surface-alt)]'
                          : selected && result && verdict === false
                            ? 'border-[var(--dk-danger)] bg-[var(--dk-surface-alt)]'
                            : selected
                              ? 'border-[var(--dk-accent)] bg-[var(--dk-surface-alt)]'
                              : 'border-[var(--dk-border)] hover:border-[var(--dk-accent)]'
                      }`}
                    >
                      <input
                        type="radio"
                        name={question.id}
                        value={option.id}
                        checked={selected ?? false}
                        disabled={Boolean(result)}
                        onChange={() =>
                          setAnswers((prev) => ({ ...prev, [question.id]: option.id }))
                        }
                        className="mt-0.5 accent-[var(--dk-accent)]"
                      />
                      <span>{option.text}</span>
                    </label>
                  );
                })}
              </div>
              {result ? (
                <p
                  className={`mt-3 rounded-lg border-l-2 py-1 pl-3 text-sm leading-relaxed ${
                    verdict
                      ? 'border-[var(--dk-ok)] text-[var(--dk-text-muted)]'
                      : 'border-[var(--dk-danger)] text-[var(--dk-text-muted)]'
                  }`}
                >
                  <strong className="text-[var(--dk-text)]">
                    {verdict ? 'Correct. ' : 'Not quite. '}
                  </strong>
                  {question.explanation}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="mt-6 flex items-center gap-4">
        {result ? (
          <>
            <p className="text-lg font-semibold">
              {result.score} / {result.total}
            </p>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setAnswers({});
              }}
              className="rounded-lg border border-[var(--dk-border)] px-4 py-2 text-sm font-semibold hover:border-[var(--dk-accent)]"
            >
              Try again
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled={!complete || pending}
            onClick={() =>
              startTransition(async () => {
                setResult(await submitQuizAction(slug, answers));
              })
            }
            className="rounded-lg bg-[var(--dk-accent)] px-4 py-2 text-sm font-semibold text-[var(--dk-bg)] disabled:opacity-40"
          >
            {pending ? 'Checking…' : 'Check answers'}
          </button>
        )}
      </div>
    </section>
  );
}

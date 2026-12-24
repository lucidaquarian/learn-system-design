'use client';

import { useState, useTransition } from 'react';
import type { Quiz as QuizData } from '@course/content-schema';
import { submitQuizAction, type QuizResult } from '@/lib/actions';

const WORDS = [
  'No',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
];

/** Small counts read better spelled out in a heading; larger ones do not. */
const count = (n: number) => WORDS[n] ?? String(n);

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
    <section id="quiz" className="mt-14 scroll-mt-6 border-t border-app-ink pt-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="t-title">
          {count(questions.length)} question{questions.length === 1 ? '' : 's'}
        </h2>
        {/* A number that changes in place — the one job the mono step has. */}
        <p className="t-tick text-app-ink-muted">
          {answered} of {questions.length} answered
        </p>
      </div>
      <p className="t-body measure mt-2 text-app-ink-muted">
        Answer them all, then check. Each explanation also says why the near-miss is wrong.
      </p>

      <ol className="mt-6">
        {questions.map((question, index) => {
          const chosen = answers[question.id];
          const verdict = result?.correctness[question.id];
          return (
            <li key={question.id} className="border-t border-app-border py-5">
              <p className="t-body font-medium">
                <span className="text-app-ink-muted">{index + 1}. </span>
                {question.prompt}
              </p>
              <div className="mt-3 ml-5 space-y-2">
                {question.options.map((option) => {
                  const selected = chosen === option.id;
                  const isCorrectChoice = result && option.id === question.correct_option_id;
                  const wrongPick = selected && result && verdict === false;
                  return (
                    <label
                      key={option.id}
                      className="t-body flex cursor-pointer items-start gap-2.5"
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
                        className="mt-1 shrink-0 accent-[var(--app-accent)]"
                      />
                      {/* Right and wrong are marked by a rule under the words,
                          never by colour alone. */}
                      <span
                        className={
                          isCorrectChoice
                            ? 'border-b-2 border-[var(--dk-ok)] font-medium'
                            : wrongPick
                              ? 'border-b-2 border-[var(--dk-danger)]'
                              : selected
                                ? 'border-b-2 border-app-ink-muted'
                                : ''
                        }
                      >
                        {option.text}
                      </span>
                    </label>
                  );
                })}
              </div>
              {result ? (
                <p className="t-body mt-3 ml-5 text-app-ink-muted">
                  <strong className="font-semibold text-app-ink">
                    {verdict ? 'Correct. ' : 'Not quite. '}
                  </strong>
                  {question.explanation}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="flex items-center gap-5 border-t border-app-border pt-5">
        {result ? (
          <>
            <p className="t-readout tabular-nums">
              {result.score} / {result.total}
            </p>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setAnswers({});
              }}
              className="t-label rounded-control border border-app-border-strong px-4 py-2.5 font-medium hover:border-app-ink"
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
            className="t-label rounded-control bg-app-accent px-4 py-2.5 font-medium text-app-on-accent disabled:opacity-40"
          >
            {pending ? 'Checking…' : 'Check my answers'}
          </button>
        )}
      </div>
    </section>
  );
}

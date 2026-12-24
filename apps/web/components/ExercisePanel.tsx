'use client';

import { useState, useTransition } from 'react';
import type { Exercise } from '@course/content-schema';
import { submitExerciseAction } from '@/lib/actions';

/**
 * The design exercise, shown only to learners on the staff track. The rubric is
 * visible before writing on purpose: at staff level, knowing what a good answer
 * has to cover is most of the skill being practised.
 */
const LEVELS = [0, 1, 2, 3] as const;

export function ExercisePanel({ slug, exercise }: { slug: string; exercise: Exercise }) {
  const [body, setBody] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [showRubric, setShowRubric] = useState(true);

  return (
    <section id="exercise" className="mt-14 scroll-mt-20">
      <h2 className="t-title font-semibold">Design exercise</h2>

      <div className="mt-4 rounded-plate border border-app-border bg-app-well p-5">
        <div className="lesson-prose">
          {exercise.prompt.split('\n\n').map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setShowRubric((v) => !v)}
        className="mt-5 t-body font-semibold text-app-ink"
      >
        {showRubric ? 'Hide' : 'Show'} rubric ({exercise.rubric.length} criteria)
      </button>

      {showRubric ? (
        <>
          {/* Five criteria by four levels does not survive a phone: the columns
 collapse to a few words each and the rows grow enormously tall.
 Below `md` the same rubric renders as one card per criterion. */}
          <div className="mt-3 hidden overflow-x-auto rounded-plate border border-app-border md:block">
            <table className="w-full border-collapse t-body">
              <thead>
                <tr className="bg-app-well text-left">
                  <th className="p-3 font-semibold">Criterion</th>
                  {LEVELS.map((level) => (
                    <th key={level} className="p-3 font-semibold">
                      {level}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {exercise.rubric.map((criterion) => (
                  <tr key={criterion.name} className="border-t border-app-border align-top">
                    <th scope="row" className="p-3 text-left font-semibold">
                      {criterion.name}
                    </th>
                    {LEVELS.map((level) => (
                      <td key={level} className="p-3 text-app-ink-muted">
                        {criterion.levels[level]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ol className="mt-3 space-y-3 md:hidden">
            {exercise.rubric.map((criterion) => (
              <li
                key={criterion.name}
                className="rounded-plate border border-app-border bg-app-well p-4"
              >
                <p className="font-semibold">{criterion.name}</p>
                <dl className="mt-2 space-y-2 t-body">
                  {LEVELS.map((level) => (
                    <div key={level} className="flex gap-3">
                      <dt
                        aria-label={`Level ${level}`}
                        className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-control bg-app-well font-semibold tabular-nums"
                      >
                        {level}
                      </dt>
                      <dd className="text-app-ink-muted">{criterion.levels[level]}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ol>
        </>
      ) : null}

      <label htmlFor="exercise-body" className="mt-6 block t-body font-semibold">
        Your answer
      </label>
      <textarea
        id="exercise-body"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        rows={12}
        placeholder="Write your design. Aim to hit every rubric criterion explicitly."
        className="mt-2 w-full rounded-plate border border-app-border bg-app-well p-4 font-[inherit] t-body outline-none focus:border-app-ink"
      />

      <div className="mt-3 flex items-center gap-4">
        <button
          type="button"
          disabled={body.trim().length < 80 || pending}
          onClick={() =>
            startTransition(async () => {
              const result = await submitExerciseAction(slug, body);
              setMessage(result.message);
            })
          }
          className="rounded-control bg-app-accent px-4 py-2 t-body font-semibold text-app-on-accent disabled:opacity-40"
        >
          {pending ? 'Submitting…' : 'Submit'}
        </button>
        <span className="t-label text-app-ink-muted">
          {body.trim().split(/\s+/).filter(Boolean).length} words
        </span>
      </div>

      {message ? <p className="mt-3 t-body text-app-ink-muted">{message}</p> : null}
    </section>
  );
}

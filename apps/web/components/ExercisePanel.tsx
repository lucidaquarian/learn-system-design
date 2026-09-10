'use client';

import { useState, useTransition } from 'react';
import type { Exercise } from '@course/content-schema';
import { submitExerciseAction } from '@/lib/actions';

/**
 * The design exercise, shown only to learners on the staff track. The rubric is
 * visible before writing on purpose: at staff level, knowing what a good answer
 * has to cover is most of the skill being practised.
 */
export function ExercisePanel({ slug, exercise }: { slug: string; exercise: Exercise }) {
  const [body, setBody] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [showRubric, setShowRubric] = useState(true);

  return (
    <section id="exercise" className="mt-14 scroll-mt-20">
      <h2 className="text-2xl font-bold">Design exercise</h2>

      <div className="mt-4 rounded-xl border border-[var(--dk-border)] bg-[var(--dk-surface)] p-5">
        <div className="lesson-prose text-[0.98rem]">
          {exercise.prompt.split('\n\n').map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setShowRubric((v) => !v)}
        className="mt-5 text-sm font-semibold text-[var(--dk-accent)]"
      >
        {showRubric ? 'Hide' : 'Show'} rubric ({exercise.rubric.length} criteria)
      </button>

      {showRubric ? (
        <div className="mt-3 overflow-x-auto rounded-xl border border-[var(--dk-border)]">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-[var(--dk-surface-alt)] text-left">
                <th className="p-3 font-semibold">Criterion</th>
                {[0, 1, 2, 3].map((level) => (
                  <th key={level} className="p-3 font-semibold">
                    {level}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {exercise.rubric.map((criterion) => (
                <tr key={criterion.name} className="border-t border-[var(--dk-border)] align-top">
                  <th scope="row" className="p-3 text-left font-semibold">
                    {criterion.name}
                  </th>
                  {([0, 1, 2, 3] as const).map((level) => (
                    <td key={level} className="p-3 text-[var(--dk-text-muted)]">
                      {criterion.levels[level]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <label htmlFor="exercise-body" className="mt-6 block text-sm font-semibold">
        Your answer
      </label>
      <textarea
        id="exercise-body"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        rows={12}
        placeholder="Write your design. Aim to hit every rubric criterion explicitly."
        className="mt-2 w-full rounded-xl border border-[var(--dk-border)] bg-[var(--dk-surface)] p-4 font-[inherit] text-sm leading-relaxed outline-none focus:border-[var(--dk-accent)]"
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
          className="rounded-lg bg-[var(--dk-accent)] px-4 py-2 text-sm font-semibold text-[var(--dk-bg)] disabled:opacity-40"
        >
          {pending ? 'Submitting…' : 'Submit'}
        </button>
        <span className="text-xs text-[var(--dk-text-muted)]">
          {body.trim().split(/\s+/).filter(Boolean).length} words
        </span>
      </div>

      {message ? <p className="mt-3 text-sm text-[var(--dk-text-muted)]">{message}</p> : null}
    </section>
  );
}

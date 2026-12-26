'use client';

import { useState, useTransition } from 'react';
import { RUBRIC_LEVELS, type Exercise } from '@course/content-schema';
import {
  saveSelfAssessmentAction,
  submitExerciseAction,
  type SelfAssessmentResult,
} from '@/lib/actions';

/** The 0-3 scale comes from the schema, so the form and the validator cannot drift apart. */
const LEVELS = RUBRIC_LEVELS;
type Level = (typeof RUBRIC_LEVELS)[number];

/**
 * The design exercise, shown only to learners on the staff track. The rubric is
 * visible before writing on purpose: at staff level, knowing what a good answer
 * has to cover is most of the skill being practised.
 *
 * Nothing here grades the answer. After submitting, the learner scores it
 * against the same rubric themselves — judging your own design against a stated
 * bar is part of what the exercise is practising — and that is what gets
 * stored. It is labelled as a self-assessment everywhere it appears, because
 * that is what it is.
 */
export function ExercisePanel({ slug, exercise }: { slug: string; exercise: Exercise }) {
  const [body, setBody] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [showRubric, setShowRubric] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [scores, setScores] = useState<Record<string, Level>>({});
  const [assessment, setAssessment] = useState<SelfAssessmentResult | null>(null);
  const [saving, startSaving] = useTransition();

  const scored = exercise.rubric.filter((criterion) => criterion.name in scores).length;
  const complete = scored === exercise.rubric.length;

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
              setSubmissionId(result.submissionId);
              setSubmitted(true);
              // A second submission is a new row: any total shown belongs to the old one.
              setAssessment(null);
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

      {submitted ? (
        <div className="mt-9 border-t border-app-ink pt-6">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="t-body font-semibold">Score your own answer</h3>
            <p className="t-tick text-app-ink-muted">
              {scored} of {exercise.rubric.length} scored
            </p>
          </div>
          <p className="t-body measure mt-2 text-app-ink-muted">
            Nothing marks this for you. Read the level descriptions again and say where your answer
            actually landed — the gap between what you meant and what you wrote down is the thing
            worth finding.
          </p>

          <div className="mt-5">
            {exercise.rubric.map((criterion, index) => {
              const chosen = scores[criterion.name];
              return (
                <div key={criterion.name} className="border-t border-app-border py-4">
                  <fieldset>
                    <legend className="t-body font-medium">{criterion.name}</legend>
                    <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                      {LEVELS.map((level) => (
                        <label
                          key={level}
                          className="t-body flex cursor-pointer items-center gap-2"
                        >
                          <input
                            type="radio"
                            name={`rubric-score-${index}`}
                            value={level}
                            checked={chosen === level}
                            onChange={() => {
                              setScores((prev) => ({ ...prev, [criterion.name]: level }));
                              // A saved total next to changed radios would be a
                              // readout disagreeing with the picture.
                              setAssessment(null);
                            }}
                            className="shrink-0 accent-[var(--app-accent)]"
                          />
                          <span className="tabular-nums">{level}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  {chosen === undefined ? null : (
                    <p className="t-label measure mt-2 text-app-ink-muted">
                      {criterion.levels[chosen]}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-5 border-t border-app-border pt-5">
            <button
              type="button"
              disabled={!complete || saving}
              onClick={() =>
                startSaving(async () => {
                  setAssessment(await saveSelfAssessmentAction(slug, scores, submissionId));
                })
              }
              className="t-label rounded-control bg-app-accent px-4 py-2.5 font-medium text-app-on-accent disabled:opacity-40"
            >
              {saving ? 'Saving…' : 'Save self-assessment'}
            </button>
            {assessment && assessment.total !== null ? (
              <p className="t-readout tabular-nums">
                {assessment.total} / {assessment.max}
              </p>
            ) : null}
          </div>
          {assessment ? (
            <p className="mt-3 t-body text-app-ink-muted">{assessment.message}</p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

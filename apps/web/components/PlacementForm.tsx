'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { Track } from '@course/content-schema';
import {
  MAX_PLACEMENT_SCORE,
  PLACEMENT_QUESTIONS,
  TRACK_LABELS,
  scorePlacement,
} from '@/lib/placement';
import { savePlacementAction } from '@/lib/actions';

const TRACKS: Track[] = ['foundations', 'core', 'staff'];

export function PlacementForm({ currentTrack }: { currentTrack: Track }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<{ track: Track; score: number } | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const complete = PLACEMENT_QUESTIONS.every((q) => answers[q.id]);
  const preview = scorePlacement(answers);

  const commit = (manualTrack?: Track) =>
    startTransition(async () => {
      const result = await savePlacementAction(answers, manualTrack);
      setSaved(result);
      router.refresh();
    });

  return (
    <div className="mt-8">
      <ol data-testid="placement-questions" className="space-y-6">
        {PLACEMENT_QUESTIONS.map((question, index) => (
          <li
            key={question.id}
            className="rounded-xl border border-[var(--dk-border)] bg-[var(--dk-surface)] p-5"
          >
            <p className="font-semibold">
              <span className="mr-2 text-[var(--dk-text-muted)]">{index + 1}.</span>
              {question.prompt}
            </p>
            <div className="mt-3 space-y-2">
              {question.options.map((option) => (
                <label
                  key={option.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm ${
                    answers[question.id] === option.id
                      ? 'border-[var(--dk-accent)] bg-[var(--dk-surface-alt)]'
                      : 'border-[var(--dk-border)] hover:border-[var(--dk-accent)]'
                  }`}
                >
                  <input
                    type="radio"
                    name={question.id}
                    value={option.id}
                    checked={answers[question.id] === option.id}
                    onChange={() => setAnswers((prev) => ({ ...prev, [question.id]: option.id }))}
                    className="mt-0.5 accent-[var(--dk-accent)]"
                  />
                  <span>{option.text}</span>
                </label>
              ))}
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-8 rounded-xl border border-[var(--dk-border)] bg-[var(--dk-surface)] p-5">
        {saved ? (
          <>
            <p className="text-sm text-[var(--dk-text-muted)]">
              Saved. You are on the{' '}
              <strong className="text-[var(--dk-text)]">{TRACK_LABELS[saved.track].title}</strong>{' '}
              track.
            </p>
            <p className="mt-1 text-sm text-[var(--dk-text-muted)]">
              {TRACK_LABELS[saved.track].blurb}
            </p>
          </>
        ) : (
          <>
            <p className="text-sm text-[var(--dk-text-muted)]">
              {complete
                ? `Score ${preview.score} of ${MAX_PLACEMENT_SCORE} — suggested track: `
                : 'Answer all six questions to see a suggestion. Current track: '}
              <strong className="text-[var(--dk-text)]">
                {TRACK_LABELS[complete ? preview.track : currentTrack].title}
              </strong>
            </p>
            <button
              type="button"
              disabled={!complete || pending}
              onClick={() => commit()}
              className="mt-4 rounded-lg bg-[var(--dk-accent)] px-4 py-2 text-sm font-semibold text-[var(--dk-bg)] disabled:opacity-40"
            >
              {pending ? 'Saving…' : 'Use this track'}
            </button>
          </>
        )}

        <div className="mt-6 border-t border-[var(--dk-border)] pt-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--dk-text-muted)]">
            Or choose for yourself
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {TRACKS.map((track) => (
              <button
                key={track}
                type="button"
                disabled={pending}
                onClick={() => commit(track)}
                className={`rounded-lg border px-3 py-1.5 text-sm font-semibold disabled:opacity-40 ${
                  (saved?.track ?? currentTrack) === track
                    ? 'border-[var(--dk-accent)] text-[var(--dk-accent)]'
                    : 'border-[var(--dk-border)] hover:border-[var(--dk-accent)]'
                }`}
              >
                {TRACK_LABELS[track].title}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

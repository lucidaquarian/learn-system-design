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
          <li key={question.id} className="rounded-plate border border-app-border bg-app-well p-5">
            <p className="font-semibold">
              <span className="mr-2 text-app-ink-muted">{index + 1}.</span>
              {question.prompt}
            </p>
            <div className="mt-3 space-y-2">
              {question.options.map((option) => (
                <label
                  key={option.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-control border p-3 t-body ${
                    answers[question.id] === option.id
                      ? 'border-app-ink bg-app-well'
                      : 'border-app-border hover:border-app-ink'
                  }`}
                >
                  <input
                    type="radio"
                    name={question.id}
                    value={option.id}
                    checked={answers[question.id] === option.id}
                    onChange={() => setAnswers((prev) => ({ ...prev, [question.id]: option.id }))}
                    className="mt-0.5 accent-[var(--app-accent)]"
                  />
                  <span>{option.text}</span>
                </label>
              ))}
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-8 rounded-plate border border-app-border bg-app-well p-5">
        {saved ? (
          <>
            <p className="t-body text-app-ink-muted">
              Saved. You are on the{' '}
              <strong className="text-app-ink">{TRACK_LABELS[saved.track].title}</strong> track.
            </p>
            <p className="mt-1 t-body text-app-ink-muted">{TRACK_LABELS[saved.track].blurb}</p>
          </>
        ) : (
          <>
            <p className="t-body text-app-ink-muted">
              {complete
                ? `Score ${preview.score} of ${MAX_PLACEMENT_SCORE} — suggested track: `
                : 'Answer all six questions to see a suggestion. Current track: '}
              <strong className="text-app-ink">
                {TRACK_LABELS[complete ? preview.track : currentTrack].title}
              </strong>
            </p>
            <button
              type="button"
              disabled={!complete || pending}
              onClick={() => commit()}
              className="mt-4 rounded-control bg-app-accent px-4 py-2 t-body font-semibold text-app-on-accent disabled:opacity-40"
            >
              {pending ? 'Saving…' : 'Use this track'}
            </button>
          </>
        )}

        <div className="mt-6 border-t border-app-border pt-4">
          <p className="t-label font-semibold r text-app-ink-muted">Or choose for yourself</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {TRACKS.map((track) => (
              <button
                key={track}
                type="button"
                disabled={pending}
                onClick={() => commit(track)}
                className={`rounded-control border px-3 py-1.5 t-body font-semibold disabled:opacity-40 ${
                  (saved?.track ?? currentTrack) === track
                    ? 'border-app-ink text-app-ink'
                    : 'border-app-border hover:border-app-ink'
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

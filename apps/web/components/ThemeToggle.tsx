'use client';

import { useTransition } from 'react';
import type { ThemeMode } from '@course/diagram-kit';
import { setThemeAction } from '@/lib/actions';

export function ThemeToggle({ mode }: { mode: ThemeMode }) {
  const [pending, startTransition] = useTransition();
  const next: ThemeMode = mode === 'dark' ? 'light' : 'dark';

  return (
    <button
      type="button"
      aria-label={`Switch to ${next} theme`}
      disabled={pending}
      onClick={() => {
        // Flip the attribute immediately so CSS variables update without a
        // round trip; the action persists the choice for the next request.
        document.documentElement.dataset.theme = next;
        startTransition(() => {
          void setThemeAction(next);
        });
      }}
      className="rounded-control border border-app-border bg-app-well px-2.5 py-1.5 t-label font-semibold text-app-ink hover:border-app-ink disabled:opacity-60"
    >
      {mode === 'dark' ? 'Light' : 'Dark'}
    </button>
  );
}

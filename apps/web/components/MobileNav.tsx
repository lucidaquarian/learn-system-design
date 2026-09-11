'use client';

import { useEffect, useState, type ReactNode } from 'react';

/**
 * Course navigation on narrow screens, where the sidebar is hidden.
 *
 * Without it a learner on a phone can open a lesson but cannot browse to
 * another one — the only links out are previous and next.
 *
 * The nav itself is rendered on the server and passed in as children, so the
 * drawer adds interactivity without pulling the content tree into the client
 * bundle.
 */
export function MobileNav({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    // Stop the page behind the drawer scrolling with it.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-course-nav"
        aria-label="Course navigation"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-lg border border-[var(--dk-border)] bg-[var(--dk-surface-alt)] px-2.5 py-1.5 text-xs font-semibold"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden fill="none">
          <path
            d="M1 3h12M1 7h12M1 11h12"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
        Lessons
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/60"
          />
          <div
            id="mobile-course-nav"
            className="relative flex h-full w-80 max-w-[85vw] flex-col bg-[var(--dk-surface)]"
          >
            <div className="flex justify-end border-b border-[var(--dk-border)] p-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-1.5 text-sm font-semibold"
              >
                Close
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto" onClick={() => setOpen(false)}>
              {children}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

'use client';

import { useId, useState } from 'react';

export interface GlossaryTermProps {
  term: string;
  definition: string;
  children?: React.ReactNode;
}

/**
 * A glossary tooltip that also works without a pointer: it is a real button
 * with aria-describedby, so keyboard and screen-reader users get the same
 * definition hover users get.
 */
export function GlossaryTerm({ term, definition, children }: GlossaryTermProps) {
  const [open, setOpen] = useState(false);
  const id = useId();

  if (!definition) return <>{children ?? term}</>;

  return (
    <span className="relative inline-block">
      <button
        type="button"
        aria-describedby={open ? id : undefined}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((v) => !v)}
        className="cursor-help border-b border-dotted border-[var(--dk-accent)] font-medium text-[var(--dk-text)]"
      >
        {children ?? term}
      </button>
      {open ? (
        <span
          role="tooltip"
          id={id}
          className="absolute bottom-full left-1/2 z-20 mb-2 w-64 -translate-x-1/2 rounded-lg border border-[var(--dk-border)] bg-[var(--dk-surface)] p-3 text-sm font-normal leading-snug text-[var(--dk-text-muted)] shadow-lg"
        >
          <span className="mb-1 block font-semibold text-[var(--dk-text)]">{term}</span>
          {definition}
        </span>
      ) : null}
    </span>
  );
}

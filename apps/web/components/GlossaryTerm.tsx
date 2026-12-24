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
        className="cursor-help border-b border-dotted border-app-border-strong font-medium text-app-ink"
      >
        {children ?? term}
      </button>
      {open ? (
        <span
          role="tooltip"
          id={id}
          className="t-label absolute bottom-full left-1/2 z-20 mb-2 w-64 -translate-x-1/2 rounded-plate border border-app-border-strong bg-app-plate p-3 font-normal text-app-ink-muted"
        >
          <span className="mb-1 block font-semibold text-app-ink">{term}</span>
          {definition}
        </span>
      ) : null}
    </span>
  );
}

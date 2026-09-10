import type { ReactNode } from 'react';
import type { MDXComponents } from 'mdx/types';
import * as widgets from '@course/diagram-kit/widgets';
import { normalizeTerm } from '@course/content-schema';
import { GlossaryTerm } from './GlossaryTerm';

export type CalloutKind = 'note' | 'warning' | 'insight' | 'tradeoff';

const CALLOUT_STYLE: Record<CalloutKind, { border: string; label: string }> = {
  note: { border: 'var(--dk-accent)', label: 'Note' },
  warning: { border: 'var(--dk-danger)', label: 'Watch out' },
  insight: { border: 'var(--dk-ok)', label: 'Key idea' },
  tradeoff: { border: 'var(--dk-warn)', label: 'Trade-off' },
};

/** A boxed aside. Kinds are fixed so the visual language stays consistent. */
export function Callout({
  kind = 'note',
  title,
  children,
}: {
  kind?: CalloutKind;
  title?: string;
  children: ReactNode;
}) {
  const style = CALLOUT_STYLE[kind];
  return (
    <aside
      className="my-6 rounded-xl border border-l-4 border-[var(--dk-border)] bg-[var(--dk-surface)] p-4"
      style={{ borderLeftColor: style.border }}
    >
      <p
        className="mb-1 text-xs font-bold uppercase tracking-wider"
        style={{ color: style.border }}
      >
        {title ?? style.label}
      </p>
      <div className="text-[0.98rem] leading-relaxed text-[var(--dk-text-muted)] [&>*+*]:mt-3">
        {children}
      </div>
    </aside>
  );
}

/** A definition list of numbers worth remembering. */
export function Figures({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="my-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-[var(--dk-border)] bg-[var(--dk-surface)] p-4"
        >
          <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--dk-text-muted)]">
            {item.label}
          </dt>
          <dd className="mt-1 text-lg font-bold tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Builds the component map for one lesson. `<Term>` resolves against that
 * lesson's glossary entries, so a term is defined once in YAML and every use
 * across every lesson picks up the same wording.
 */
export function mdxComponents(glossary: { term: string; definition: string }[]): MDXComponents {
  const lookup = new Map(glossary.map((entry) => [normalizeTerm(entry.term), entry.definition]));

  const Term = ({ children }: { children: string }) => (
    <GlossaryTerm term={children} definition={lookup.get(normalizeTerm(children)) ?? ''}>
      {children}
    </GlossaryTerm>
  );

  return {
    ...(widgets as unknown as MDXComponents),
    Callout,
    Figures,
    Term,
  };
}

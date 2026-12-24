import type { ReactNode } from 'react';
import type { MDXComponents } from 'mdx/types';
import * as widgets from '@course/diagram-kit/widgets';
import { normalizeTerm } from '@course/content-schema';
import { headingId } from '@/lib/outline';
import { GlossaryTerm } from './GlossaryTerm';

export type CalloutKind = 'note' | 'warning' | 'insight' | 'tradeoff';

const CALLOUT_STYLE: Record<CalloutKind, { border: string; label: string }> = {
  note: { border: 'var(--app-ink)', label: 'Note' },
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
    <aside className="my-6 border-l-2 py-1 pl-4" style={{ borderLeftColor: style.border }}>
      <p className="t-label mb-1 font-semibold">{title ?? style.label}</p>
      <div className="t-body text-app-ink-muted [&>*+*]:mt-3">{children}</div>
    </aside>
  );
}

/** A definition list of numbers worth remembering. */
export function Figures({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="my-7 grid gap-x-6 gap-y-4 border-y border-app-border py-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <div key={item.label}>
          <dd className="t-readout tabular-nums">{item.value}</dd>
          <dt className="t-label mt-1 text-app-ink-muted">{item.label}</dt>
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

  const headingText = (node: ReactNode): string =>
    typeof node === 'string' ? node : Array.isArray(node) ? node.map(headingText).join('') : '';

  return {
    ...(widgets as unknown as MDXComponents),
    h2: ({ children }: { children?: ReactNode }) => (
      <h2 id={headingId(headingText(children))} className="scroll-mt-20">
        {children}
      </h2>
    ),
    Callout,
    Figures,
    Term,
  };
}

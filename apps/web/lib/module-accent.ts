/**
 * A module's mark in a navigation list, taken from the diagram vocabulary.
 *
 * This is the one place chrome borrows a diagram colour, and it is a label on
 * the thing it names rather than a wash: three pixels against a module's own
 * row, never a tint across a page. Tinting a storage lesson purple would
 * double-book the colour that means "durable storage" inside the diagram on the
 * same screen, which is the reason the accent elsewhere is ink.
 *
 * Assignment follows subject, not order — storage takes the data colour because
 * storage is what that colour means. Modules with no single subject (the
 * capstones draw every component there is, the staff track is about judgement
 * rather than components) take ink, which is also the honest answer.
 */
const ACCENTS: Record<string, string> = {
  'b0-how-software-runs': 'var(--dk-compute)',
  'b1-reading-a-diagram': 'var(--dk-route)',
  'b2-first-system': 'var(--dk-client)',
  'm0-foundations-of-scale': 'var(--dk-client)',
  'm1-networking-and-delivery': 'var(--dk-route)',
  'm1a-api-design': 'var(--dk-route)',
  'm2-storage-fundamentals': 'var(--dk-data)',
  'm3-caching': 'var(--dk-cache)',
  'm4-async-systems': 'var(--dk-queue)',
  'm5-distributed-theory': 'var(--dk-data)',
  'm6-reliability-and-ops': 'var(--dk-edge)',
  'm7-scaling-compute': 'var(--dk-compute)',
  'm8-security-and-tenancy': 'var(--dk-edge)',
  'm11-ai-infrastructure': 'var(--dk-queue)',
};

export function moduleAccent(moduleId: string): string {
  return ACCENTS[moduleId] ?? 'var(--color-app-ink)';
}

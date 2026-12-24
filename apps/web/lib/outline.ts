/**
 * The lesson's section list, for the rail beside the script.
 *
 * Headings are read from the raw MDX rather than from the compiled tree because
 * `compileMDX` hands back an opaque element. Both sides of the link — the rail
 * entry and the rendered heading — call `headingId` here, so they cannot drift.
 */
export interface OutlineEntry {
  id: string;
  title: string;
}

export function headingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const FENCE = /^```[\s\S]*?^```/gm;

export function outlineOf(body: string): OutlineEntry[] {
  // A `## ` inside a fenced block is code, not a heading.
  const prose = body.replace(FENCE, '');
  const entries: OutlineEntry[] = [];
  for (const match of prose.matchAll(/^##\s+(.+?)\s*$/gm)) {
    const title = match[1]?.trim();
    if (title) entries.push({ id: headingId(title), title });
  }
  return entries;
}

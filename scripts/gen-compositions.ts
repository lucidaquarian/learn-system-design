#!/usr/bin/env tsx
/**
 * Regenerates packages/animations/src/compositions/registry.generated.ts from
 * the compositions directory. Run by `pnpm ci`, which also fails if the file on
 * disk is stale — that way the registry is derived, never hand-maintained, and
 * parallel module workers never conflict over it.
 */
import { readdirSync, existsSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { COMPOSITIONS_DIR, REGISTRY_FILE, repoPath } from './lib/paths';

const camel = (slug: string): string =>
  slug.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());

export function discoverCompositions(): string[] {
  if (!existsSync(COMPOSITIONS_DIR)) return [];
  return readdirSync(COMPOSITIONS_DIR)
    .filter((entry) => {
      const dir = join(COMPOSITIONS_DIR, entry);
      return statSync(dir).isDirectory() && existsSync(join(dir, 'index.tsx'));
    })
    .sort();
}

export function renderRegistry(slugs: readonly string[]): string {
  const imports = slugs
    .map((slug) => `import * as ${camel(slug)} from './${slug}/index';`)
    .join('\n');
  const entries = slugs.map((slug) => `  '${slug}': ${camel(slug)},`).join('\n');

  return `// GENERATED FILE — do not edit by hand.
// Run \`pnpm gen:compositions\` after adding or removing a composition.
import type { LessonComposition } from '../lib/composition';
${imports}${imports ? '\n' : ''}
export const compositions = {
${entries}${entries ? '\n' : ''}} satisfies Record<string, LessonComposition>;

export type CompositionId = keyof typeof compositions;
`;
}

export function registryIsCurrent(): boolean {
  if (!existsSync(REGISTRY_FILE)) return false;
  return readFileSync(REGISTRY_FILE, 'utf8') === renderRegistry(discoverCompositions());
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'));
if (isMain) {
  const slugs = discoverCompositions();
  writeFileSync(REGISTRY_FILE, renderRegistry(slugs));
  // eslint-disable-next-line no-console
  console.log(`wrote ${repoPath(REGISTRY_FILE)} with ${slugs.length} composition(s)`);
}

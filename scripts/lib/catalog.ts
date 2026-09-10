import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { WIDGET_IDS } from '@course/content-schema';
import { WIDGETS_DIR, repoPath } from './paths';

export interface CatalogState {
  ids: Set<string>;
  /** Ids whose component is still the shared placeholder. */
  stubs: Set<string>;
  problems: string[];
}

/**
 * Checks the widget catalog against the code in both directions: every catalog
 * id must resolve to an exported component, and every component file must be
 * listed in the catalog. Neither side can drift without failing validation.
 */
export function readCatalog(): CatalogState {
  const ids = new Set<string>(WIDGET_IDS);
  const stubs = new Set<string>();
  const problems: string[] = [];

  for (const id of WIDGET_IDS) {
    const file = join(WIDGETS_DIR, `${id}.tsx`);
    if (!existsSync(file)) {
      problems.push(`catalog entry "${id}" has no component at ${repoPath(file)}`);
      continue;
    }
    const source = readFileSync(file, 'utf8');
    if (!new RegExp(`export function ${id}\\b`).test(source)) {
      problems.push(`${repoPath(file)} does not export a component named ${id}`);
    }
    if (source.includes('WidgetPlaceholder')) stubs.add(id);
  }

  for (const file of readdirSync(WIDGETS_DIR).filter((f) => f.endsWith('.tsx'))) {
    const name = file.replace(/\.tsx$/, '');
    if (name.startsWith('Widget')) continue;
    if (!ids.has(name)) {
      problems.push(`${repoPath(join(WIDGETS_DIR, file))} is not listed in the widget catalog`);
    }
  }

  return { ids, stubs, problems };
}

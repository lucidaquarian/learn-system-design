#!/usr/bin/env tsx
/**
 * Renders lesson compositions to apps/web/public/videos/<slug>.mp4.
 *
 *   pnpm render <slug>      one lesson
 *   pnpm render --all       every registered composition
 *   pnpm render --changed   lessons touched on this branch
 *
 * The Remotion bundle is built once and reused across slugs, which is what
 * makes a full 118-lesson render tractable.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import {
  ANIMATIONS_DIR,
  COMPOSITIONS_DIR,
  DIAGRAM_KIT_DIR,
  REMOTION_ENTRY,
  VIDEO_OUT_DIR,
  repoPath,
} from './lib/paths';
import { changedSlugs, sharedVisualsChanged } from './lib/git';
import { discoverCompositions } from './gen-compositions';
import { Report, info, step } from './lib/report';
import { CHROMIUM } from './lib/chromium';

/** Newest modification time anywhere under a directory. */
function newestMtime(dir: string, depth = 8): number {
  if (!existsSync(dir) || depth === 0) return 0;
  let newest = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const path = join(dir, entry.name);
    newest = Math.max(
      newest,
      entry.isDirectory() ? newestMtime(path, depth - 1) : statSync(path).mtimeMs,
    );
  }
  return newest;
}

/** Modification time of one file, or 0 when it is not there. */
function fileMtime(path: string): number {
  return existsSync(path) ? statSync(path).mtimeMs : 0;
}

const DIAGRAM_KIT_SRC = join(DIAGRAM_KIT_DIR, 'src');
const WIDGETS_DIR = join(DIAGRAM_KIT_SRC, 'widgets');

/**
 * The diagram-kit code every composition is built from, whatever it draws:
 * the theme, the animation helpers, the geometry, the primitives and the
 * barrel file.
 *
 * `widgets/` is deliberately not here — see widgetMtimeFor. `__tests__/`
 * never reaches a bundle, so a test edit is not a reason to re-render.
 */
function diagramKitCoreMtime(): number {
  return Math.max(
    newestMtime(join(DIAGRAM_KIT_SRC, 'theme')),
    newestMtime(join(DIAGRAM_KIT_SRC, 'anim')),
    newestMtime(join(DIAGRAM_KIT_SRC, 'lib')),
    newestMtime(join(DIAGRAM_KIT_SRC, 'primitives')),
    fileMtime(join(DIAGRAM_KIT_SRC, 'index.ts')),
  );
}

/** Exported name -> the widget file that defines it. Built once per run. */
let widgetExports: Map<string, string> | undefined;
function widgetExportIndex(): Map<string, string> {
  if (widgetExports) return widgetExports;
  const index = new Map<string, string>();
  if (existsSync(WIDGETS_DIR)) {
    for (const entry of readdirSync(WIDGETS_DIR)) {
      if (!entry.endsWith('.ts') && !entry.endsWith('.tsx')) continue;
      const path = join(WIDGETS_DIR, entry);
      for (const match of readFileSync(path, 'utf8').matchAll(
        /export (?:const|function|class) (\w+)/g,
      )) {
        index.set(match[1] as string, path);
      }
    }
  }
  widgetExports = index;
  return index;
}

/**
 * Newest mtime among the widget files this composition actually reaches.
 *
 * Twenty-six of the compositions import a widget: they render it in
 * presentation mode, or read its data constants, so that the video and the
 * interactive widget on the page cannot drift apart — `consistent-hashing`
 * and its ring both say 1.94x because they share the source. Those videos do
 * depend on that widget's code.
 *
 * The other hundred do not, and watching all of `widgets/` for them meant one
 * new widget re-rendered all 127 videos: building CostModeler in the wave-3
 * fan-out cost a four-hour render for a file that 126 of them never load.
 *
 * Imports this cannot parse fall back to the whole directory. A needless
 * re-render costs minutes; a stale video that reports itself current is a
 * defect that ships.
 */
function widgetMtimeFor(slug: string): number {
  const entry = join(COMPOSITIONS_DIR, slug, 'index.tsx');
  if (!existsSync(entry)) return newestMtime(WIDGETS_DIR);

  const source = readFileSync(entry, 'utf8');
  const blocks = [...source.matchAll(/import\s*\{([^}]*)\}\s*from\s*'@course\/diagram-kit'/g)];
  if (blocks.length === 0) {
    // Imports diagram-kit some other way (namespace, deep path): stay safe.
    return source.includes('@course/diagram-kit') ? newestMtime(WIDGETS_DIR) : 0;
  }

  const index = widgetExportIndex();
  const reached = new Set<string>();
  for (const block of blocks) {
    for (const specifier of (block[1] as string).split(',')) {
      const name = specifier.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0]?.trim();
      const file = name ? index.get(name) : undefined;
      if (file) reached.add(file);
    }
  }
  if (reached.size === 0) return 0;

  // Every widget is drawn inside the shared widget chrome.
  reached.add(join(WIDGETS_DIR, 'WidgetFrame.tsx'));
  return Math.max(...[...reached].map(fileMtime));
}

/**
 * True when the rendered MP4 and poster are newer than everything they are
 * derived from: the composition itself, the shared animation shell, the
 * diagram-kit core, and whichever widgets this composition actually imports.
 *
 * Without this, a change to any shared visual file re-renders every lesson on
 * every gate run — correct, but it means a rebase or a docs commit pays a full
 * re-render for output that is already current. At 141 lessons that is hours
 * per run rather than seconds.
 *
 * Note this narrows the *filter*, not the candidate list. `--changed` still
 * treats any diagram-kit edit as invalidating everything (sharedVisualsChanged
 * in lib/git.ts) and offers all 127 compositions here; it has to, because a
 * widget lives outside every composition directory and so maps to no slug of
 * its own. This function is what then declines to re-render the ones that
 * never load it.
 */
function renderIsFresh(slug: string): boolean {
  const video = join(VIDEO_OUT_DIR, `${slug}.mp4`);
  const poster = join(VIDEO_OUT_DIR, `${slug}.jpg`);
  if (!existsSync(video) || !existsSync(poster)) return false;

  const rendered = Math.min(statSync(video).mtimeMs, statSync(poster).mtimeMs);
  const newestSource = Math.max(
    newestMtime(join(COMPOSITIONS_DIR, slug)),
    newestMtime(join(ANIMATIONS_DIR, 'src', 'lib')),
    diagramKitCoreMtime(),
    widgetMtimeFor(slug),
  );
  return rendered > newestSource;
}

function resolveTargets(args: string[]): string[] {
  const available = discoverCompositions();
  if (args.includes('--all')) return available;

  if (args.includes('--changed')) {
    if (sharedVisualsChanged()) {
      info('shared diagram-kit or animation code changed - rendering every composition');
      return available;
    }
    return changedSlugs().filter((slug) => available.includes(slug));
  }

  const slugs = args.filter((a) => !a.startsWith('--'));
  const unknown = slugs.filter((s) => !available.includes(s));
  if (unknown.length > 0) {
    throw new Error(`no composition for: ${unknown.join(', ')}`);
  }
  return slugs;
}

async function main(): Promise<number> {
  const args = process.argv.slice(2);
  const report = new Report();

  let targets: string[];
  try {
    targets = resolveTargets(args);
  } catch (error) {
    report.error((error as Error).message);
    return report.finish('render');
  }

  if (targets.length === 0) {
    info('nothing to render');
    return 0;
  }

  if (!existsSync(CHROMIUM)) {
    info(`chromium not found at ${CHROMIUM}; letting Remotion resolve its own browser`);
  }
  mkdirSync(VIDEO_OUT_DIR, { recursive: true });

  const force = args.includes('--force');
  const stale = force ? targets : targets.filter((slug) => !renderIsFresh(slug));
  const skipped = targets.length - stale.length;
  if (skipped > 0) info(`${skipped} composition(s) already current; pass --force to re-render`);
  if (stale.length === 0) {
    step('every requested render is up to date');
    return 0;
  }
  targets = stale;

  step(`bundling Remotion project (${targets.length} composition(s) to render)`);
  const bundleStart = Date.now();
  const serveUrl = await bundle({
    entryPoint: REMOTION_ENTRY,
    onProgress: () => undefined,
  });
  info(`bundled in ${((Date.now() - bundleStart) / 1000).toFixed(1)}s`);

  for (const slug of targets) {
    const outputLocation = join(VIDEO_OUT_DIR, `${slug}.mp4`);
    const started = Date.now();
    try {
      const composition = await selectComposition({
        serveUrl,
        id: slug,
        inputProps: {},
        ...(existsSync(CHROMIUM) ? { browserExecutable: CHROMIUM } : {}),
      });

      let lastLogged = -1;
      await renderMedia({
        composition,
        serveUrl,
        codec: 'h264',
        outputLocation,
        inputProps: {},
        concurrency: Number(process.env.REMOTION_CONCURRENCY ?? 2),
        chromiumOptions: { gl: 'swangle' },
        ...(existsSync(CHROMIUM) ? { browserExecutable: CHROMIUM } : {}),
        onProgress: ({ progress }) => {
          const percent = Math.floor(progress * 100);
          if (percent >= lastLogged + 25) {
            lastLogged = percent;
            info(`  ${slug} ${percent}%`);
          }
        },
      });

      // A poster, so the lesson page shows the diagram rather than a black box
      // before the learner presses play. 40% in lands past the title card, in a
      // content scene, for every composition built on the standard shell.
      await renderStill({
        composition,
        serveUrl,
        output: join(VIDEO_OUT_DIR, `${slug}.jpg`),
        frame: Math.floor(composition.durationInFrames * 0.4),
        imageFormat: 'jpeg',
        jpegQuality: 80,
        inputProps: {},
        chromiumOptions: { gl: 'swangle' },
        ...(existsSync(CHROMIUM) ? { browserExecutable: CHROMIUM } : {}),
      });

      const seconds = ((Date.now() - started) / 1000).toFixed(1);
      const mb = (statSync(outputLocation).size / 1_000_000).toFixed(2);
      const duration = (composition.durationInFrames / composition.fps).toFixed(1);
      step(`${slug} -> ${repoPath(outputLocation)} (${duration}s video, ${mb} MB, ${seconds}s)`);
    } catch (error) {
      report.error(`${slug}: ${(error as Error).message}`);
    }
  }

  return report.finish(`render ${targets.length} composition(s)`);
}

main().then(
  (code) => process.exit(code),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);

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
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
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

/**
 * True when the rendered MP4 and poster are newer than everything they are
 * derived from: the composition itself, the shared animation shell, and
 * diagram-kit.
 *
 * Without this, a change to any shared visual file re-renders every lesson on
 * every gate run — correct, but it means a rebase or a docs commit pays a full
 * re-render for output that is already current. At 141 lessons that is hours
 * per run rather than seconds.
 */
function renderIsFresh(slug: string): boolean {
  const video = join(VIDEO_OUT_DIR, `${slug}.mp4`);
  const poster = join(VIDEO_OUT_DIR, `${slug}.jpg`);
  if (!existsSync(video) || !existsSync(poster)) return false;

  const rendered = Math.min(statSync(video).mtimeMs, statSync(poster).mtimeMs);
  const newestSource = Math.max(
    newestMtime(join(COMPOSITIONS_DIR, slug)),
    newestMtime(join(ANIMATIONS_DIR, 'src', 'lib')),
    newestMtime(join(DIAGRAM_KIT_DIR, 'src')),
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

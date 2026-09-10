#!/usr/bin/env tsx
/**
 * Renders still frames from a composition to PNG, for reviewing an animation
 * without watching the whole video.
 *
 *   pnpm stills consistent-hashing --at 1,5,12,30 --out /tmp/review
 *
 * `--at` takes seconds. With no `--at`, it samples evenly across the video,
 * which is the quickest way to see whether every scene actually renders.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import { REMOTION_ENTRY, REPO_ROOT } from './lib/paths';
import { Report, info, step } from './lib/report';
import { CHROMIUM } from './lib/chromium';

async function main(): Promise<number> {
  const args = process.argv.slice(2);
  const report = new Report();
  const slug = args.find((a) => !a.startsWith('--'));
  if (!slug) {
    report.error('usage: pnpm stills <slug> [--at 1,5,12] [--out <dir>]');
    return report.finish('stills');
  }

  const atFlag = args.includes('--at') ? args[args.indexOf('--at') + 1] : undefined;
  const outDir = args.includes('--out')
    ? (args[args.indexOf('--out') + 1] as string)
    : join(REPO_ROOT, '.stills', slug);

  step(`bundling for ${slug}`);
  const serveUrl = await bundle({ entryPoint: REMOTION_ENTRY, onProgress: () => undefined });
  const browser = existsSync(CHROMIUM) ? { browserExecutable: CHROMIUM } : {};

  const composition = await selectComposition({ serveUrl, id: slug, inputProps: {}, ...browser });
  const totalSeconds = composition.durationInFrames / composition.fps;

  const seconds = atFlag
    ? atFlag.split(',').map((s) => Number(s.trim()))
    : Array.from({ length: 8 }, (_, i) => Math.round((totalSeconds * (i + 0.5)) / 8));

  mkdirSync(outDir, { recursive: true });

  for (const second of seconds) {
    const frame = Math.min(composition.durationInFrames - 1, Math.round(second * composition.fps));
    const output = join(outDir, `${slug}-${String(second).padStart(3, '0')}s.png`);
    await renderStill({
      composition,
      serveUrl,
      output,
      frame,
      imageFormat: 'png',
      inputProps: {},
      chromiumOptions: { gl: 'swangle' },
      ...browser,
    });
    info(`  ${second}s (frame ${frame}) -> ${output}`);
  }

  step(`${seconds.length} still(s) in ${outDir}`);
  return report.finish(`stills ${slug}`);
}

main().then(
  (code) => process.exit(code),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);

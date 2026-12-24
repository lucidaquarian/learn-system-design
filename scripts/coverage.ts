#!/usr/bin/env tsx
/**
 * Measures how much of each frame a composition actually draws on.
 *
 *   pnpm coverage consistent-hashing
 *   pnpm coverage --all --every 3
 *
 * `pnpm validate` checks narration timing, word counts and link resolution.
 * None of those can tell you a frame is two-thirds empty, and reading the
 * coordinates a scene *declares* cannot either: opacity is driven by the frame
 * number, so a static reading counts elements the viewer cannot see. This
 * renders real frames and counts the pixels that are not background.
 *
 * It measures *where* the drawing is, not how much of it there is. Counting ink
 * was the first attempt and it was wrong in a way worth recording: text is thin
 * strokes, so a scene of well-spread type covered 2% of the frame and scored
 * the same as a diagram huddled in one corner. The content area is divided into
 * a grid instead, and a frame is judged on how many cells it reaches. That is
 * the rule the videos are actually held to — fill the content area — and a
 * caption-sized label in a cell counts the same as a filled box.
 *
 * It reports; it does not gate. A closing scene that holds one question is
 * meant to be sparse, and so is the content area under the opening title card.
 * A run of low frames in the middle of a lesson is the finding — that is a
 * scene still assembling itself while the viewer watches, or one laid out in
 * the top third of a frame that does not reflow.
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import sharp from 'sharp';
import { CAPTION_BAND_HEIGHT, HEIGHT, WIDTH } from '../packages/animations/src/lib/constants';
import { discoverCompositions } from './gen-compositions';
import { REMOTION_ENTRY } from './lib/paths';
import { Report, info, step } from './lib/report';
import { CHROMIUM } from './lib/chromium';

/** Cells the content area is divided into. */
const COLS = 8;
const ROWS = 5;
/** A cell counts as reached once this share of it is drawn on. */
const CELL_INK = 0.004;
/** Below this share of cells reached, a frame is worth looking at. */
const THIN = 0.35;
/** How far a pixel must sit from the background to count as drawn on. */
const INK_DISTANCE = 24;

async function coverageOf(file: string): Promise<number> {
  const width = WIDTH;
  const height = HEIGHT - CAPTION_BAND_HEIGHT;
  const { data } = await sharp(file)
    // The caption band always carries text; leaving it in would mark the cells
    // along the bottom reached on every frame of every lesson.
    .extract({ left: 0, top: 0, width, height })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const seen = new Map<number, number>();
  for (let i = 0; i < data.length; i += 3) {
    const key =
      (data[i] as number) * 65536 + (data[i + 1] as number) * 256 + (data[i + 2] as number);
    seen.set(key, (seen.get(key) ?? 0) + 1);
  }
  let background = 0;
  let best = -1;
  for (const [key, count] of seen) {
    if (count > best) {
      best = count;
      background = key;
    }
  }
  const br = background >> 16;
  const bg = (background >> 8) & 255;
  const bb = background & 255;

  const cells = new Array<number>(COLS * ROWS).fill(0);
  for (let i = 0; i < data.length; i += 3) {
    const distance =
      Math.abs((data[i] as number) - br) +
      Math.abs((data[i + 1] as number) - bg) +
      Math.abs((data[i + 2] as number) - bb);
    if (distance <= INK_DISTANCE) continue;
    const pixel = i / 3;
    const col = Math.min(COLS - 1, Math.floor(((pixel % width) / width) * COLS));
    const row = Math.min(ROWS - 1, Math.floor((Math.floor(pixel / width) / height) * ROWS));
    cells[row * COLS + col] = (cells[row * COLS + col] as number) + 1;
  }

  const cellPixels = (width / COLS) * (height / ROWS);
  const reached = cells.filter((ink) => ink / cellPixels >= CELL_INK).length;
  return reached / cells.length;
}

async function main(): Promise<number> {
  const args = process.argv.slice(2);
  const report = new Report();
  const every = args.includes('--every') ? Number(args[args.indexOf('--every') + 1]) : 3;
  const slugs = args.includes('--all')
    ? discoverCompositions()
    : args.filter((a) => !a.startsWith('--') && Number.isNaN(Number(a)));

  if (slugs.length === 0) {
    report.error('usage: pnpm coverage <slug> | --all [--every <seconds>]');
    return report.finish('coverage');
  }

  step(`bundling for ${slugs.length} composition(s)`);
  const serveUrl = await bundle({ entryPoint: REMOTION_ENTRY, onProgress: () => undefined });
  const browser = existsSync(CHROMIUM) ? { browserExecutable: CHROMIUM } : {};
  const scratch = mkdtempSync(join(tmpdir(), 'coverage-'));

  try {
    for (const slug of slugs) {
      const composition = await selectComposition({
        serveUrl,
        id: slug,
        inputProps: {},
        ...browser,
      });
      const totalSeconds = composition.durationInFrames / composition.fps;
      const thin: string[] = [];
      const all: number[] = [];

      // Past the standard title card. Before it the content area is empty by
      // design, and reporting that for every lesson is noise, not a finding.
      for (let second = 3; second < totalSeconds; second += every) {
        const output = join(scratch, `${slug}-${second}.png`);
        await renderStill({
          composition,
          serveUrl,
          output,
          frame: Math.round(second * composition.fps),
          imageFormat: 'png',
          inputProps: {},
          chromiumOptions: { gl: 'swangle' },
          ...browser,
        });
        const reached = await coverageOf(output);
        rmSync(output, { force: true });
        all.push(reached);
        if (reached < THIN) thin.push(`${second}s`);
      }

      const sorted = [...all].sort((a, b) => a - b);
      const median = (sorted[Math.floor(sorted.length / 2)] ?? 0) * 100;
      if (thin.length > 0) {
        report.warn(
          `${slug}: median ${median.toFixed(0)}% of the frame reached, thin at ${thin.join(' ')}`,
        );
      } else {
        info(`  ${slug}: median ${median.toFixed(0)}% of the frame reached, nothing thin`);
      }
    }
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }

  return report.finish('coverage');
}

main().then(
  (code) => process.exit(code),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);

import { readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CAPTION_FADE_FRAMES as FADE,
  captionOpacity,
  checkCues,
  cueAt,
  cueFrames,
  cueIndexAt,
  narrationDuration,
  secondsToFrames,
  type Cue,
} from '../narration';

const FPS = 30;

/** Three cues back to back, which is how every narration in this course is authored. */
const ADJACENT: Cue[] = [
  { from: 2, to: 6, text: 'one' },
  { from: 6, to: 10, text: 'two' },
  { from: 10, to: 14, text: 'three' },
];

/** The same three with a half-second of silence in the middle. */
const GAPPED: Cue[] = [
  { from: 2, to: 6, text: 'one' },
  { from: 6.5, to: 10, text: 'two' },
  { from: 10, to: 14, text: 'three' },
];

describe('cueIndexAt / cueAt', () => {
  it('treats a cue end as exclusive, so a shared boundary belongs to the later cue', () => {
    expect(cueIndexAt(ADJACENT, secondsToFrames(6, FPS) - 1, FPS)).toBe(0);
    expect(cueIndexAt(ADJACENT, secondsToFrames(6, FPS), FPS)).toBe(1);
    expect(cueAt(ADJACENT, secondsToFrames(6, FPS), FPS)?.text).toBe('two');
  });

  it('returns nothing in the lead-in and after the last cue', () => {
    expect(cueIndexAt(ADJACENT, 0, FPS)).toBe(-1);
    expect(cueAt(ADJACENT, 0, FPS)).toBeNull();
    expect(cueAt(ADJACENT, secondsToFrames(14, FPS), FPS)).toBeNull();
  });
});

describe('captionOpacity', () => {
  it('is fully opaque on the first frame of a cue that follows another', () => {
    // The defect this pins: the ramp `(frame - start) / fade` is 0 at `frame === start`, so every
    // cue change blanked the caption box for exactly one frame.
    for (const seconds of [6, 10]) {
      expect(captionOpacity(ADJACENT, secondsToFrames(seconds, FPS), FPS)).toBe(1);
    }
  });

  it('does not dip anywhere between the first fade-in and the last fade-out', () => {
    const first = secondsToFrames(ADJACENT[0]!.from, FPS);
    const last = secondsToFrames(ADJACENT[ADJACENT.length - 1]!.to, FPS) - 1;
    const dips: number[] = [];
    for (let frame = first + FADE; frame <= last - FADE; frame += 1) {
      if (captionOpacity(ADJACENT, frame, FPS) < 1) dips.push(frame);
    }
    expect(dips).toEqual([]);
  });

  it('fades in from zero at the first cue and out to zero at the last', () => {
    const start = secondsToFrames(ADJACENT[0]!.from, FPS);
    expect(captionOpacity(ADJACENT, start, FPS)).toBe(0);
    expect(captionOpacity(ADJACENT, start + FADE, FPS)).toBe(1);

    const lastVisible = secondsToFrames(ADJACENT[ADJACENT.length - 1]!.to, FPS) - 1;
    expect(captionOpacity(ADJACENT, lastVisible, FPS)).toBe(0);
    expect(captionOpacity(ADJACENT, lastVisible - FADE, FPS)).toBe(1);
  });

  it('is zero in the lead-in, in a gap, and in the tail', () => {
    expect(captionOpacity(ADJACENT, 0, FPS)).toBe(0);
    expect(captionOpacity(GAPPED, secondsToFrames(6.2, FPS), FPS)).toBe(0);
    expect(captionOpacity(ADJACENT, secondsToFrames(14.5, FPS), FPS)).toBe(0);
  });

  it('fades either side of a real gap, because the band genuinely empties there', () => {
    const intoGap = secondsToFrames(GAPPED[0]!.to, FPS) - 1;
    expect(captionOpacity(GAPPED, intoGap, FPS)).toBe(0);
    const outOfGap = secondsToFrames(GAPPED[1]!.from, FPS);
    expect(captionOpacity(GAPPED, outOfGap, FPS)).toBe(0);
    // ...and the cue after the gap still cuts into the one that follows it.
    expect(captionOpacity(GAPPED, secondsToFrames(10, FPS), FPS)).toBe(1);
  });

  it('stays within [0, 1] on every frame of a composition', () => {
    for (let frame = 0; frame <= narrationDuration(ADJACENT, 1.2, FPS); frame += 1) {
      const value = captionOpacity(ADJACENT, frame, FPS);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(1);
    }
  });

  it('never exceeds what the crossing ramps allow on a cue shorter than two fades', () => {
    const brief: Cue[] = [{ from: 1, to: 1 + 6 / FPS, text: 'blink' }];
    const { start, end } = cueFrames(brief[0]!, FPS);
    for (let frame = start; frame < end; frame += 1) {
      expect(captionOpacity(brief, frame, FPS)).toBeLessThan(1);
    }
  });
});

/**
 * The corpus itself. The blink was a property of all 155 narrations at once, not of any fixture,
 * so it is asserted against the real files: a new lesson that reintroduces it fails here.
 */
describe('every narration in the course', () => {
  const compositions = fileURLToPath(new URL('../../compositions', import.meta.url));
  const slugs = readdirSync(compositions, { withFileTypes: true })
    .filter(
      (entry) => entry.isDirectory() && existsSync(join(compositions, entry.name, 'narration.ts')),
    )
    .map((entry) => entry.name)
    .sort();

  it('has narration for a whole course worth of lessons', () => {
    expect(slugs.length).toBeGreaterThan(100);
  });

  it('never blanks the caption band between two cues', async () => {
    const offenders: string[] = [];
    let boundaries = 0;

    for (const slug of slugs) {
      const mod: { cues: Cue[] } = await import(join(compositions, slug, 'narration.ts'));
      const cues = mod.cues;
      expect(checkCues(cues), `${slug} narration`).toEqual([]);

      for (let i = 1; i < cues.length; i += 1) {
        const start = secondsToFrames(cues[i]!.from, FPS);
        if (start !== secondsToFrames(cues[i - 1]!.to, FPS)) continue;
        boundaries += 1;
        const opacity = captionOpacity(cues, start, FPS);
        if (opacity < 1) offenders.push(`${slug} cue ${i} at frame ${start}: opacity ${opacity}`);
      }
    }

    expect(boundaries).toBeGreaterThan(1000);
    expect(offenders).toEqual([]);
  });
});

import { FPS } from './constants';

/** One spoken/subtitled line, timed in seconds for authoring comfort. */
export interface Cue {
  from: number;
  to: number;
  text: string;
}

export const secondsToFrames = (seconds: number, fps = FPS): number => Math.round(seconds * fps);

export const cueFrames = (cue: Cue, fps = FPS): { start: number; end: number } => ({
  start: secondsToFrames(cue.from, fps),
  end: secondsToFrames(cue.to, fps),
});

/** Total composition length: the last cue's end plus a short tail. */
export const narrationDuration = (cues: readonly Cue[], tailSeconds = 1.2, fps = FPS): number => {
  const last = cues.reduce((max, cue) => Math.max(max, cue.to), 0);
  return secondsToFrames(last + tailSeconds, fps);
};

/** The cue covering `frame`, or null in a gap. */
export const cueAt = (cues: readonly Cue[], frame: number, fps = FPS): Cue | null => {
  for (const cue of cues) {
    const { start, end } = cueFrames(cue, fps);
    if (frame >= start && frame < end) return cue;
  }
  return null;
};

/** Validation used by `pnpm validate`: cues must be ordered and non-overlapping. */
export function checkCues(cues: readonly Cue[]): string[] {
  const errors: string[] = [];
  if (cues.length === 0) errors.push('narration has no cues');
  cues.forEach((cue, i) => {
    if (cue.to <= cue.from)
      errors.push(`cue ${i} ends at or before it starts (${cue.from}s → ${cue.to}s)`);
    if (cue.text.trim().length === 0) errors.push(`cue ${i} has empty text`);
    const prev = cues[i - 1];
    if (prev && cue.from < prev.to) {
      errors.push(`cue ${i} starts at ${cue.from}s, before cue ${i - 1} ends at ${prev.to}s`);
    }
  });
  return errors;
}

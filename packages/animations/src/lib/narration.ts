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

/** The index of the cue covering `frame`, or -1 in a gap. `end` is exclusive. */
export const cueIndexAt = (cues: readonly Cue[], frame: number, fps = FPS): number => {
  for (let i = 0; i < cues.length; i += 1) {
    const { start, end } = cueFrames(cues[i]!, fps);
    if (frame >= start && frame < end) return i;
  }
  return -1;
};

/** The cue covering `frame`, or null in a gap. */
export const cueAt = (cues: readonly Cue[], frame: number, fps = FPS): Cue | null => {
  const index = cueIndexAt(cues, frame, fps);
  return index < 0 ? null : cues[index]!;
};

/** Frames the caption band takes to fade in from, or out to, an empty band. */
export const CAPTION_FADE_FRAMES = 5;

/**
 * Opacity of the caption band at `frame`, 0 (empty) to 1.
 *
 * The band fades only where it genuinely empties: in at the first cue, after the lead-in silence;
 * out at the last cue, into the tail; and either side of a gap, if a narration leaves one.
 * Between two adjacent cues it does not fade at all — the text cuts.
 *
 * It used to fade at both ends of every cue, and every one of the 2,268 cue boundaries in this
 * course is authored back to back. A fade-in ramp of `(frame - start) / fade` is exactly 0 on a
 * cue's first frame, so each boundary blanked the whole caption box for one frame and dipped it
 * through zero for the ten around it: 12 to 18 blinks per video, in all 155. Adjacent cues cut
 * instead, which is the same finding as DECISIONS.md D-028 — a cut between two composed states
 * reads as nothing at all, and a fade hand-rolled over the join reads worse than the join.
 */
export function captionOpacity(cues: readonly Cue[], frame: number, fps = FPS): number {
  const index = cueIndexAt(cues, frame, fps);
  if (index < 0) return 0;

  const { start, end } = cueFrames(cues[index]!, fps);
  const prev = cues[index - 1];
  const next = cues[index + 1];
  const fade = CAPTION_FADE_FRAMES;

  const entersFromEmpty = !prev || cueFrames(prev, fps).end < start;
  const leavesToEmpty = !next || cueFrames(next, fps).start > end;

  // `end` is exclusive, so the cue's last frame on screen is `end - 1`. The fade-out is written
  // against that frame rather than `end`, so it reaches 0 while still visible instead of popping
  // from a fifth of full opacity straight to an empty band.
  const fadeIn = entersFromEmpty ? (frame - start) / fade : 1;
  const fadeOut = leavesToEmpty ? (end - 1 - frame) / fade : 1;

  return Math.max(0, Math.min(1, fadeIn, fadeOut));
}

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

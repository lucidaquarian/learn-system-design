import { linear, type Easing } from './easing';

export interface InterpolateOptions {
  easing?: Easing;
  /** Defaults to true: values outside the input range clamp to the range ends. */
  clamp?: boolean;
}

/**
 * Maps `input` from one range to another, the way Remotion's interpolate does,
 * but with no Remotion dependency so the same call works inside a browser
 * widget and inside a rendered frame.
 */
export function interpolate(
  input: number,
  inputRange: readonly [number, number],
  outputRange: readonly [number, number],
  options: InterpolateOptions = {},
): number {
  const { easing = linear, clamp = true } = options;
  const [inMin, inMax] = inputRange;
  const [outMin, outMax] = outputRange;

  if (inMax === inMin) return outMin;

  let progress = (input - inMin) / (inMax - inMin);
  if (clamp) progress = Math.min(1, Math.max(0, progress));
  return outMin + easing(progress) * (outMax - outMin);
}

/** Progress in 0..1 across a window, eased and clamped. */
export function progress(
  frame: number,
  start: number,
  duration: number,
  easing: Easing = linear,
): number {
  return interpolate(frame, [start, start + duration], [0, 1], { easing });
}

export const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

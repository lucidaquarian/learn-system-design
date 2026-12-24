import { easeInOut, easeOut, easeOutCubic, type Easing } from './easing';
import { clamp01, interpolate, progress } from './interpolate';
import { pointOnCubic, pointOnPolyline, type Point } from './geometry';

/** Opacity ramp. The default 12-frame fade is the course's standard entrance. */
export const fadeIn = (frame: number, start = 0, duration = 12): number =>
  progress(frame, start, duration, easeOut);

export const fadeOut = (frame: number, start: number, duration = 12): number =>
  1 - progress(frame, start, duration, easeOut);

/** Fades in, holds, fades out. Returns opacity. */
export function fadeInOut(frame: number, start: number, hold: number, fade = 10): number {
  if (frame < start) return 0;
  if (frame > start + fade + hold + fade) return 0;
  return Math.min(
    fadeIn(frame, start, fade),
    1 - progress(frame, start + fade + hold, fade, easeOut),
  );
}

/** Slide-and-fade entrance. Returns a transform-ready offset plus opacity. */
export function riseIn(
  frame: number,
  start = 0,
  duration = 16,
  distance = 14,
): { opacity: number; dy: number } {
  const t = progress(frame, start, duration, easeOutCubic);
  return { opacity: t, dy: (1 - t) * distance };
}

/**
 * Stroke-dash values that draw a line on over time. Pass the path's total
 * length; the returned pair goes straight into strokeDasharray/strokeDashoffset.
 */
export function arrowDraw(
  frame: number,
  start: number,
  duration: number,
  pathLength: number,
): { strokeDasharray: number; strokeDashoffset: number } {
  const t = progress(frame, start, duration, easeInOut);
  return { strokeDasharray: pathLength, strokeDashoffset: pathLength * (1 - t) };
}

export interface PacketTravel {
  /** Position along the path. */
  point: Point;
  /** 0..1 progress. */
  t: number;
  /** False before the packet departs and after it arrives. */
  visible: boolean;
}

/** Moves a packet along a polyline between `start` and `start + duration`. */
export function packetTravel(
  frame: number,
  start: number,
  duration: number,
  path: readonly Point[],
  easing: Easing = easeInOut,
): PacketTravel {
  const t = progress(frame, start, duration, easing);
  return {
    point: pointOnPolyline(path, t),
    t,
    visible: frame >= start && frame <= start + duration,
  };
}

/** Same, along a cubic Bézier — used where a straight hop would look mechanical. */
export function packetTravelCurve(
  frame: number,
  start: number,
  duration: number,
  curve: readonly [Point, Point, Point, Point],
  easing: Easing = easeInOut,
): PacketTravel {
  const t = progress(frame, start, duration, easing);
  return {
    point: pointOnCubic(curve[0], curve[1], curve[2], curve[3], t),
    t,
    visible: frame >= start && frame <= start + duration,
  };
}

/**
 * Opacity for an element that is on screen from the scene's first frame and
 * takes the foreground on its cue.
 *
 * The commonest way to compose a scene that is empty for its first seconds is
 * to gate each element on its own narration cue, so the frame assembles itself
 * while the viewer watches. Draw the element from the start at `rest` instead
 * and let the cue bring it to full: its region of the frame is never blank, and
 * the cue still does its job of moving the eye.
 */
export const heldEmphasis = (frame: number, cue: number, rest = 0.45, duration = 14): number =>
  rest + (1 - rest) * progress(frame, cue, duration, easeOutCubic);

/** Frame offset for the nth item in a staggered group. */
export const stagger = (index: number, framesApart = 4): number => index * framesApart;

/**
 * Re-bases a frame into a sub-timeline, like Remotion's <Sequence>. Returns null
 * before the window opens so callers can skip rendering entirely.
 */
export function sequence(frame: number, start: number, duration?: number): number | null {
  if (frame < start) return null;
  const local = frame - start;
  if (duration !== undefined && local > duration) return null;
  return local;
}

/** A 0..1 sine pulse, for "this thing is busy/hot" emphasis. */
export const pulse = (frame: number, periodInFrames = 30): number =>
  0.5 + 0.5 * Math.sin((frame / periodInFrames) * Math.PI * 2);

/** Number counting up to a target — used by estimation and cost widgets. */
export const countUp = (frame: number, start: number, duration: number, target: number): number =>
  interpolate(frame, [start, start + duration], [0, target], { easing: easeOutCubic });

/** Characters of `text` revealed so far. */
export const typewriter = (
  frame: number,
  start: number,
  charsPerFrame: number,
  text: string,
): string => text.slice(0, Math.max(0, Math.floor((frame - start) * charsPerFrame)));

export { clamp01, interpolate, progress };

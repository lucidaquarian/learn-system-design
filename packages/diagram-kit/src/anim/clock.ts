'use client';

import { useEffect, useRef, useState } from 'react';

export interface ClockOptions {
  /** Total frames before looping. Omit for a clock that runs forever. */
  durationInFrames?: number;
  fps?: number;
  loop?: boolean;
  playing?: boolean;
  /** Frame shown when the viewer prefers reduced motion. */
  reducedMotionFrame?: number;
  /**
   * Where the browser clock starts on mount.
   *
   * A widget on a lesson page is read, not watched: it has to be composed at
   * first paint, not assemble itself while the reader is already looking at it.
   * Pass the frame at which the drawing has fully arrived and the entrance
   * never plays unprompted. Remotion ignores this — a composition drives the
   * frame itself, and there the entrance is the point.
   */
  settledFrame?: number;
  /**
   * Change this to replay from frame 0. That is what makes motion answer an
   * action: the clock is still only after a click, never on arrival.
   *
   * Use a value that never returns to the one it had on mount — a counter that
   * only goes up. Coming back to the mount value reads as "never restarted"
   * and the widget settles instead of replaying.
   */
  restartKey?: number | string;
}

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The single seam between "widget animating in a browser" and "widget being
 * rendered as one video frame".
 *
 * Remotion passes `staticFrame={useCurrentFrame()}` and gets a pure function of
 * frame. In the browser `staticFrame` is undefined and the widget drives itself
 * off requestAnimationFrame. Either way the drawing code is identical, which is
 * what lets one component appear in both the lesson video and the lesson page.
 */
export function useFrame(staticFrame: number | undefined, options: ClockOptions = {}): number {
  const {
    durationInFrames,
    fps = 30,
    loop = true,
    playing = true,
    reducedMotionFrame,
    settledFrame,
    restartKey,
  } = options;

  const isStatic = typeof staticFrame === 'number';
  const [frame, setFrame] = useState(settledFrame ?? 0);
  const startRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  // The key as it was on mount. Every later value is a replay, so the first
  // paint settles and an interaction animates.
  const mountKey = useRef(restartKey);

  useEffect(() => {
    if (isStatic || !playing) return;

    const begin = restartKey === mountKey.current ? (settledFrame ?? 0) : 0;

    if (prefersReducedMotion()) {
      // Hold a representative frame rather than animate to one.
      setFrame(
        reducedMotionFrame ?? settledFrame ?? Math.round((durationInFrames ?? fps * 2) * 0.6),
      );
      return;
    }

    setFrame(begin);
    startRef.current = null;

    const tick = (now: number) => {
      if (startRef.current === null) startRef.current = now;
      const position = begin + ((now - startRef.current) / 1000) * fps;
      const next = durationInFrames
        ? loop
          ? position % durationInFrames
          : Math.min(position, durationInFrames)
        : position;
      setFrame(next);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      startRef.current = null;
    };
  }, [
    isStatic,
    playing,
    durationInFrames,
    fps,
    loop,
    reducedMotionFrame,
    settledFrame,
    restartKey,
  ]);

  return isStatic ? staticFrame : frame;
}

/** Props every widget accepts so it can be dropped into a Remotion composition. */
export interface StaticFrameProps {
  /** When provided the widget renders deterministically at this frame. */
  staticFrame?: number;
  /** Suppresses interactive chrome (buttons, sliders) in video renders. */
  presentation?: boolean;
}

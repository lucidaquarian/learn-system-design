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
  const { durationInFrames, fps = 30, loop = true, playing = true, reducedMotionFrame } = options;

  const isStatic = typeof staticFrame === 'number';
  const [frame, setFrame] = useState(0);
  const startRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (isStatic || !playing) return;

    if (prefersReducedMotion()) {
      setFrame(reducedMotionFrame ?? Math.round((durationInFrames ?? fps * 2) * 0.6));
      return;
    }

    const tick = (now: number) => {
      if (startRef.current === null) startRef.current = now;
      const elapsed = ((now - startRef.current) / 1000) * fps;
      const next = durationInFrames
        ? loop
          ? elapsed % durationInFrames
          : Math.min(elapsed, durationInFrames)
        : elapsed;
      setFrame(next);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      startRef.current = null;
    };
  }, [isStatic, playing, durationInFrames, fps, loop, reducedMotionFrame]);

  return isStatic ? staticFrame : frame;
}

/** Props every widget accepts so it can be dropped into a Remotion composition. */
export interface StaticFrameProps {
  /** When provided the widget renders deterministically at this frame. */
  staticFrame?: number;
  /** Suppresses interactive chrome (buttons, sliders) in video renders. */
  presentation?: boolean;
}

import type { ReactNode } from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { FPS } from './constants';

export interface SceneProps {
  /** Seconds from the start of the composition. */
  from: number;
  durationInSeconds: number;
  children: ReactNode;
  name?: string;
}

/**
 * A timed slice of a lesson video. Authoring in seconds keeps composition code
 * lined up with the narration cues, which are also written in seconds.
 */
export function Scene({ from, durationInSeconds, children, name }: SceneProps) {
  return (
    <Sequence
      from={Math.round(from * FPS)}
      durationInFrames={Math.round(durationInSeconds * FPS)}
      name={name}
      layout="none"
    >
      <AbsoluteFill>{children}</AbsoluteFill>
    </Sequence>
  );
}

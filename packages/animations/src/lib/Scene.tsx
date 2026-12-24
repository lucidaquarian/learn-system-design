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
 *
 * Scenes cut. Two softer handovers were built and rendered before this went
 * back to a cut, and the frames settled it:
 *
 * - A cross-dissolve puts two different diagrams on screen at once. In the
 *   reference lesson a formula landed across a server box: consecutive scenes
 *   here are usually unrelated drawings rather than two states of one thing,
 *   and overlapping them is illegible.
 * - Clearing one scene before the next arrives avoids that, but a scene at
 *   zero next to a scene at zero is a black frame. Measured on the rendered
 *   output it was a quarter-second of near-dark at every boundary — a blink,
 *   and worse than the cut it replaced.
 *
 * What made boundaries feel abrupt was not the cut. It was arriving at a scene
 * that had not finished composing itself, which the "Composing a scene" rules
 * in CLAUDE.md address, and which `pnpm coverage` measures. A cut between two
 * well-composed scenes is invisible, which is what a cut should be.
 *
 * One diagram that the narration talks through across several beats belongs in
 * a single `<Scene>`, with the beats driven from the scene-local frame — see
 * `consistent-hashing`. A scene boundary unmounts everything inside it, so
 * splitting one there rebuilds the diagram under the viewer.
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

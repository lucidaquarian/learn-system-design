import type { ComponentType } from 'react';
import type { Cue } from './narration';

/**
 * The contract every lesson composition module satisfies. The registry is
 * generated from the filesystem and type-checked against this, so a
 * malformed composition fails `pnpm typecheck` rather than at render time.
 */
export interface LessonComposition {
  default: ComponentType;
  durationInFrames: number;
  /** Mirrors the lesson's frontmatter title; kept on the module because the
   *  Remotion bundle cannot read the content tree from the filesystem. */
  title: string;
  cues?: readonly Cue[];
}

export interface RegisteredComposition {
  id: string;
  title: string;
  module: ComponentType;
  durationInFrames: number;
}

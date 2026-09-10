// GENERATED FILE — do not edit by hand.
// Run `pnpm gen:compositions` after adding or removing a composition.
import type { LessonComposition } from '../lib/composition';
import * as consistentHashing from './consistent-hashing/index';

export const compositions = {
  'consistent-hashing': consistentHashing,
} satisfies Record<string, LessonComposition>;

export type CompositionId = keyof typeof compositions;

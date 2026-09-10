import type { Layer, Track } from '@course/content-schema';

/**
 * One content library, two audiences. These two rules are the whole mechanism:
 * what a learner sees around a lesson depends on where they were placed, not on
 * which lesson they opened.
 *
 * Prerequisites are a safety net for learners who may be missing background,
 * so they fade out as the track gets more senior. Go-deeper links are the
 * opposite: they are noise for a beginner and the main draw for everyone else.
 */
export function showPrerequisites(track: Track, layer: Layer): boolean {
  if (track === 'foundations') return true;
  if (track === 'core') return layer !== 'foundations';
  return layer === 'depth';
}

export function showGoDeeper(track: Track, layer: Layer): boolean {
  if (track === 'foundations') return layer !== 'foundations';
  return true;
}

/** The staff-track exercise is gated on placement, not on the lesson. */
export const showExercise = (track: Track): boolean => track === 'staff';

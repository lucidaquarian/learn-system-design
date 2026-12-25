import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the Latency Numbers video. Seconds, in order,
 * non-overlapping. The ladder scene's beats are keyed to cues 5 through 8, so
 * changing one means checking RUNG_BEATS in index.tsx.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.5,
    text: 'A proposal in review: fetch each row from the service in the other region.',
  },
  { from: 7.5, to: 13.0, text: 'Forty rows. Forty round trips across a continent.' },
  { from: 13.0, to: 19.0, text: 'Six seconds. The design is rejected before anyone writes code.' },
  { from: 19.0, to: 24.5, text: 'That arithmetic comes from a ladder every engineer carries.' },
  {
    from: 24.5,
    to: 30.0,
    text: 'A cache reference is a nanosecond. Main memory is a hundred of them.',
  },
  {
    from: 30.0,
    to: 35.5,
    text: 'An SSD read is around a hundred microseconds — a thousand memory reads.',
  },
  { from: 35.5, to: 41.0, text: 'A round trip inside one datacentre is about half a millisecond.' },
  {
    from: 41.0,
    to: 48.0,
    text: 'Stretch a nanosecond to a second, and a trip across the world takes five years.',
  },
  { from: 48.0, to: 54.0, text: 'That last rung is not engineering. It is distance.' },
  {
    from: 54.0,
    to: 60.0,
    text: 'Light in fibre covers two hundred thousand kilometres a second.',
  },
  {
    from: 60.0,
    to: 66.0,
    text: 'New York to London and back is fifty-six milliseconds, before anything computes.',
  },
  { from: 66.0, to: 72.5, text: 'Last: the number a user experiences is not the average.' },
  {
    from: 72.5,
    to: 79.0,
    text: 'A page making a hundred calls meets a one-percent slow call about two times in three.',
  },
  { from: 79.0, to: 85.5, text: 'So the ninety-ninth percentile describes the typical page.' },
  { from: 85.5, to: 92.0, text: 'Learn the gaps, not the figures.' },
];

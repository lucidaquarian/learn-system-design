import type { Cue } from '../../lib/narration';

/** Timed captions for the Backpressure and Flow Control video. Seconds, in
 *  order, non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  { from: 2.4, to: 7.4, text: 'A hundred messages a second in. Sixty out.' },
  { from: 7.4, to: 12.4, text: 'Forty a second are accumulating, and that is just arithmetic.' },
  {
    from: 12.4,
    to: 17.4,
    text: 'There are three things a system can do about it, and no fourth.',
  },
  { from: 17.4, to: 23.4, text: 'Hold the difference in a buffer with no limit.' },
  {
    from: 23.4,
    to: 29.4,
    text: 'The depth climbs for as long as the gap lasts, and so does the wait behind it.',
  },
  {
    from: 29.4,
    to: 35.4,
    text: 'Depth divided by drain rate is the age of the work you are about to do.',
  },
  {
    from: 35.4,
    to: 41.4,
    text: 'Bound the queue and block instead, and the producer runs at the consumer’s rate.',
  },
  {
    from: 41.4,
    to: 49.4,
    text: 'Or bound it and refuse. Twenty percent rejected, eighty percent still fast.',
  },
  {
    from: 49.4,
    to: 55.4,
    text: 'Blocking works because somebody waits — so it only reaches producers that will.',
  },
  {
    from: 55.4,
    to: 61.4,
    text: 'A browser will not wait. It times out and retries, and a retry is more load.',
  },
  {
    from: 61.4,
    to: 67.4,
    text: 'So at that boundary, backpressure has to become an honest, immediate refusal.',
  },
  {
    from: 67.4,
    to: 73.4,
    text: 'And if you are shedding, choose what. Never the health checks.',
  },
  {
    from: 73.4,
    to: 79.4,
    text: 'Background recomputation first, anything a customer is waiting on last.',
  },
  {
    from: 79.4,
    to: 86.0,
    text: 'Watch the depth, the gap, and the age of the oldest item.',
  },
];

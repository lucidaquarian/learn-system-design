import type { Cue } from '../../lib/narration';

/** Timed captions for the Anatomy of a Thundering Herd video. Seconds, in
 *  order, non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.4,
    text: 'Four ways independent clients stop being independent and arrive as one.',
  },
  {
    from: 8.4,
    to: 14.4,
    text: 'An expiry. A restart. A schedule written at the top of the hour. And a push send.',
  },
  {
    from: 14.4,
    to: 20.4,
    text: 'The push is the only one somebody plans, and the only one rewarded for being sharper.',
  },
  {
    from: 20.4,
    to: 26.4,
    text: 'Minute seven: four million notifications in twenty seconds, all to one product page.',
  },
  {
    from: 26.4,
    to: 32.4,
    text: 'Minute eight: that page reaches the end of its hour, and every miss becomes a database read.',
  },
  {
    from: 32.4,
    to: 38.4,
    text: 'Minute eleven: the autoscaler adds forty instances, and served traffic goes down.',
  },
  {
    from: 38.4,
    to: 44.4,
    text: 'Minute fifteen: one read per key, the rest waiting on it. Database load falls a hundredfold.',
  },
  {
    from: 44.4,
    to: 50.4,
    text: 'The herd was never the problem. Whether a cache miss multiplies was the problem.',
  },
  {
    from: 50.4,
    to: 56.4,
    text: 'Three signals separate a herd from a busy afternoon, and you need them inside two minutes.',
  },
  {
    from: 56.4,
    to: 62.4,
    text: 'The rise is vertical, the mix of callers has not changed, and the keys are few.',
  },
  {
    from: 62.4,
    to: 68.4,
    text: 'Organic growth has a slope, brings new callers, and spreads across the key space.',
  },
  {
    from: 68.4,
    to: 74.4,
    text: 'Every prevention is variance put back on purpose, and every one of them costs something.',
  },
  {
    from: 74.4,
    to: 80.4,
    text: 'A lower hit rate, a slower deploy, a worse conversion rate. All cheaper than the outage.',
  },
  {
    from: 80.4,
    to: 86.4,
    text: 'Only one of them needs an owner outside engineering, and that is the one that recurs.',
  },
  {
    from: 86.4,
    to: 93.6,
    text: 'So ask what in your system is synchronised that does not have to be, and who made it so.',
  },
];

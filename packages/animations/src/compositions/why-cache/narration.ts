import type { Cue } from '../../lib/narration';

/** Timed captions for the Why Caching Works video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these, so
 *  changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  { from: 2.4, to: 7.0, text: 'A cache is a bet that the next request repeats an earlier one.' },
  {
    from: 7.0,
    to: 12.5,
    text: 'Rank the items of a real workload by how often they are asked for, and the curve is steep.',
  },
  {
    from: 12.5,
    to: 19.0,
    text: 'The most popular one percent of a million keys takes roughly two thirds of the requests.',
  },
  { from: 19.0, to: 25.0, text: 'So a cache does not hold the data. It holds the hot end of it.' },
  {
    from: 25.0,
    to: 31.0,
    text: 'Now the arithmetic. Every request pays for the lookup; only the misses pay for the origin.',
  },
  {
    from: 31.0,
    to: 37.5,
    text: 'At a zero hit rate the cache is pure overhead — thirty-one milliseconds instead of thirty.',
  },
  {
    from: 37.5,
    to: 44.0,
    text: 'Break-even is the lookup cost over the origin cost. Here that is about three percent.',
  },
  { from: 44.0, to: 50.5, text: 'At ninety percent, the typical request is four milliseconds.' },
  {
    from: 50.5,
    to: 56.5,
    text: 'And the origin now sees one request in ten, which is usually the real reason to cache.',
  },
  {
    from: 56.5,
    to: 62.5,
    text: 'None of it is free. A cache costs memory, and memory is the expensive storage.',
  },
  {
    from: 62.5,
    to: 68.5,
    text: 'It is a second copy of the truth, and the two copies can disagree.',
  },
  {
    from: 68.5,
    to: 75.0,
    text: 'It is a new failure mode: an optimisation quietly becomes load-bearing.',
  },
  { from: 75.0, to: 80.5, text: 'And every miss pays for the lookup it wasted.' },
  {
    from: 80.5,
    to: 87.0,
    text: 'So ask what share of requests repeat, and how stale an answer is allowed to be.',
  },
];

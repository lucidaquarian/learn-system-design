import type { Cue } from '../../lib/narration';

/** Timed captions for the Invalidation and Staleness video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these, so
 *  changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Invalidation is one line of code, and it is the hard problem in caching.',
  },
  { from: 8.0, to: 14.5, text: 'One row changes, and these five cache keys are now wrong.' },
  {
    from: 14.5,
    to: 20.0,
    text: 'Nothing in the system holds that list. You inferred it, and one day you will miss one.',
  },
  { from: 20.0, to: 24.0, text: 'That is the difficulty: the dependency is implicit.' },
  {
    from: 24.0,
    to: 30.5,
    text: 'Now the race. A reader misses and fetches version one from the origin.',
  },
  {
    from: 30.5,
    to: 37.0,
    text: 'Before it stores anything, a writer commits version two and deletes the key.',
  },
  {
    from: 37.0,
    to: 43.5,
    text: 'The delete finds nothing there, because the reader has not written yet.',
  },
  {
    from: 43.5,
    to: 48.0,
    text: 'The reader stores version one, and nothing is coming to correct it.',
  },
  {
    from: 48.0,
    to: 54.5,
    text: 'Three answers. An expiry bounds how wrong you can be, and needs no message to arrive.',
  },
  {
    from: 54.5,
    to: 61.0,
    text: 'Explicit invalidation closes the common case, and still needs the expiry behind it.',
  },
  {
    from: 61.0,
    to: 67.5,
    text: 'Or put a version in the key, so a write makes a new key and invalidates nothing.',
  },
  { from: 67.5, to: 74.0, text: 'Then decide, per piece of data, how stale it may be.' },
  {
    from: 74.0,
    to: 80.5,
    text: 'A description, minutes. A price, seconds, and read again at checkout.',
  },
  {
    from: 80.5,
    to: 87.0,
    text: 'That is a product decision, and somebody other than you should be signing it.',
  },
  { from: 87.0, to: 93.5, text: 'Ask how long this may be wrong, and what it costs when it is.' },
];

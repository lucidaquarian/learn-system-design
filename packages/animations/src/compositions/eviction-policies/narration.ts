import type { Cue } from '../../lib/narration';

/** Timed captions for the LRU, LFU, and Friends video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these, so
 *  changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.0, text: 'A full cache, and one more key arrives. Something has to go.' },
  {
    from: 8.0,
    to: 14.0,
    text: 'The best possible choice evicts whatever is wanted furthest in the future. Nobody can compute that.',
  },
  {
    from: 14.0,
    to: 20.0,
    text: 'LRU guesses that what nobody has wanted recently will not be wanted now.',
  },
  {
    from: 20.0,
    to: 26.0,
    text: 'LFU guesses that popularity is stable, and drops the key seen fewest times.',
  },
  {
    from: 26.0,
    to: 32.0,
    text: 'FIFO drops the oldest resident and keeps no metadata at all. Random keeps even less.',
  },
  {
    from: 32.0,
    to: 38.5,
    text: 'On an ordinary hot set LRU and LFU land close together, with FIFO and random behind.',
  },
  { from: 38.5, to: 45.0, text: 'Now a scan: ten keys, each of them wanted exactly once.' },
  {
    from: 45.0,
    to: 52.0,
    text: 'Every scan key is the most recent thing in the cache, so LRU hands the hot set away.',
  },
  {
    from: 52.0,
    to: 58.5,
    text: 'LFU does not. The scan keys were seen once; the hot keys were seen dozens of times.',
  },
  { from: 58.5, to: 65.0, text: 'Twelve points of hit rate, on the same requests, from one choice.' },
  {
    from: 65.0,
    to: 71.5,
    text: 'Nothing implements these exactly. Exact LRU moves a shared ordering on every hit.',
  },
  {
    from: 71.5,
    to: 78.0,
    text: 'So caches sample a few keys, or sweep a reference bit, or decay their counters.',
  },
  {
    from: 78.0,
    to: 84.5,
    text: 'And the other half of the decision is whether to admit the new value at all.',
  },
  {
    from: 84.5,
    to: 91.0,
    text: 'A cache guesses about the future twice: once on arrival, once on eviction.',
  },
];

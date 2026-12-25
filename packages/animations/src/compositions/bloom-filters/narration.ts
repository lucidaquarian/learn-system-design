import type { Cue } from '../../lib/narration';

/** Timed captions for the Bloom Filters video. Seconds, in order,
 *  non-overlapping. Scene boundaries in index.tsx follow these. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.5, text: 'An LSM tree with seven levels has seven places a key could be.' },
  {
    from: 8.5,
    to: 15.0,
    text: 'A read for a key that is not there checks all seven. Seven lookups to say no.',
  },
  { from: 15.0, to: 21.5, text: 'A bit array, all zeros, and a few independent hash functions.' },
  { from: 21.5, to: 28.0, text: 'To add a key, hash it k ways and set those k bits to one.' },
  { from: 28.0, to: 34.5, text: 'To check a key, hash it the same k ways and look at those bits.' },
  { from: 34.5, to: 41.0, text: 'Any one of them zero, and the key was definitely never added.' },
  {
    from: 41.0,
    to: 47.5,
    text: 'All of them set, and the key is probably there — probably, because other keys set bits too.',
  },
  {
    from: 47.5,
    to: 54.0,
    text: 'So there are false positives, and there is never a false negative.',
  },
  {
    from: 54.0,
    to: 60.5,
    text: 'That asymmetry is the whole value. Maybe simply means go and do the real lookup.',
  },
  {
    from: 60.5,
    to: 67.0,
    text: 'The answer your system returns is never wrong, only sometimes more expensive.',
  },
  {
    from: 67.0,
    to: 73.5,
    text: 'About ten bits per key buys one per cent. Five more bits divides that by ten.',
  },
  {
    from: 73.5,
    to: 80.0,
    text: 'And no key is stored, so a long URL costs exactly what a small integer costs.',
  },
  {
    from: 80.0,
    to: 86.5,
    text: 'Fill one past its size and every query answers maybe. Never wrong; it just stops helping.',
  },
  {
    from: 86.5,
    to: 93.0,
    text: 'So build one per immutable file, where the count is known the moment it is written.',
  },
  {
    from: 93.0,
    to: 99.5,
    text: 'Before using any of these, ask what being wrong costs, and in which direction.',
  },
];

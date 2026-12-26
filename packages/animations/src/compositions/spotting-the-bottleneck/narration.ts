import type { Cue } from '../../lib/narration';

/** Timed captions for Where Systems Break: Reading for Bottlenecks. Seconds,
 *  in order, non-overlapping. The scene timings in index.tsx read from the same
 *  numbers, so a cue and the beat it describes cannot drift apart. */
export const cues: Cue[] = [
  { from: 2.4, to: 7.0, text: 'A system runs at the speed of its narrowest point.' },
  {
    from: 7.0,
    to: 12.0,
    text: 'Two thousand requests a second going in. Five hundred coming out.',
  },
  {
    from: 12.0,
    to: 17.0,
    text: 'Work backs up in front of the constraint. Find the queue, find the bottleneck.',
  },
  {
    from: 17.0,
    to: 22.0,
    text: 'And the constraint often looks idle. Blocked looks exactly like relaxed.',
  },
  { from: 22.0, to: 26.5, text: 'Four things run out.' },
  { from: 26.5, to: 30.0, text: 'CPU: requests start waiting for a core instead of using one.' },
  { from: 30.0, to: 33.5, text: 'Memory does not degrade. It cliffs.' },
  { from: 33.5, to: 37.0, text: 'Disk: operations per second, and bytes per second.' },
  { from: 37.0, to: 40.5, text: 'Network fills, and packets queue or drop.' },
  {
    from: 40.5,
    to: 46.0,
    text: 'And a fifth, which is usually the real one: a number somebody configured.',
  },
  {
    from: 46.0,
    to: 51.5,
    text: 'Waiting is not linear. At fifty percent busy you wait about one service time.',
  },
  { from: 51.5, to: 56.0, text: 'At ninety percent, nine. At ninety-nine percent, ninety-nine.' },
  {
    from: 56.0,
    to: 62.0,
    text: 'So "we are only at eighty percent" is a sentence worth arguing with.',
  },
  {
    from: 62.0,
    to: 68.0,
    text: 'Forty milliseconds in the application. Three hundred waiting on the database.',
  },
  { from: 68.0, to: 73.5, text: 'Make the application twice as fast, and you win six percent.' },
  {
    from: 73.5,
    to: 79.0,
    text: 'Cover each box. If a request cannot be served, or not fast enough, it is a candidate.',
  },
  { from: 79.0, to: 85.0, text: 'Then ask: which resource runs out first, and at what number?' },
];

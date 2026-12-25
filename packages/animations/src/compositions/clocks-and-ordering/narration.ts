import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the logical clocks video. Seconds, in order,
 * non-overlapping. The scene timings in index.tsx are keyed to these.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Two writes for the same key. One stamped 02.400, the other 03.000.',
  },
  { from: 8.0, to: 13.5, text: 'The later stamp wins, so the first value is dropped.' },
  {
    from: 13.5,
    to: 20.0,
    text: 'But that machine\u2019s clock is 1.4 seconds fast. Its write happened first.',
  },
  {
    from: 20.0,
    to: 26.0,
    text: 'What you needed was not when, but whether one could have caused the other.',
  },
  {
    from: 26.0,
    to: 32.0,
    text: 'Same process in order, a send before its receipt, and whatever follows from those.',
  },
  {
    from: 32.0,
    to: 38.0,
    text: 'One execution, three processes, stamped by each machine\u2019s own clock.',
  },
  {
    from: 38.0,
    to: 44.0,
    text: 'C reads later than A throughout, and after a correction it even reads backwards.',
  },
  {
    from: 44.0,
    to: 50.0,
    text: 'Lamport\u2019s counter: increment on every event, carry it on every message.',
  },
  {
    from: 50.0,
    to: 56.0,
    text: 'If a happened before b, its number is smaller. The converse is not true.',
  },
  {
    from: 56.0,
    to: 62.0,
    text: 'One number always compares, so for unrelated events it invents an order.',
  },
  { from: 62.0, to: 68.0, text: 'Keep one counter per process instead, and carry all of them.' },
  {
    from: 68.0,
    to: 74.0,
    text: 'Now a pair compares three ways: before, after, or neither of those.',
  },
  {
    from: 74.0,
    to: 80.0,
    text: 'Two zero zero against zero zero one. Neither dominates, so they are concurrent.',
  },
  { from: 80.0, to: 86.0, text: 'Riak returns both values and lets the application merge them.' },
  {
    from: 86.0,
    to: 92.0,
    text: 'Last-write-wins compares timestamps instead, and silently drops one of them.',
  },
  {
    from: 92.0,
    to: 98.0,
    text: 'When two concurrent writes meet, does your store know they were concurrent?',
  },
];

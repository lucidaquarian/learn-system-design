import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the distributed locking video. Seconds, in order,
 * non-overlapping. The scene timings in index.tsx are keyed to these.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'One line of Redis, and the job will not run twice. Except that it can.',
  },
  {
    from: 8.0,
    to: 14.0,
    text: 'A lock with a timeout is a lease, and a lease with no check at the resource is a suggestion.',
  },
  {
    from: 14.0,
    to: 20.5,
    text: 'In one process the kernel enforces it. Across machines, nothing enforces anything.',
  },
  {
    from: 20.5,
    to: 27.0,
    text: 'At most one holder believes it holds the lock - and that belief can already be wrong.',
  },
  {
    from: 27.0,
    to: 33.5,
    text: 'So ask first: is this lock for efficiency, or for correctness?',
  },
  {
    from: 33.5,
    to: 40.0,
    text: 'Efficiency: a duplicate run wastes money. The simple lock is genuinely fine.',
  },
  {
    from: 40.0,
    to: 46.5,
    text: 'Correctness: two holders double-ship an order. No lock service alone is enough.',
  },
  {
    from: 46.5,
    to: 53.0,
    text: 'For those, three things, all of them required. A consensus-backed lock service.',
  },
  {
    from: 53.0,
    to: 59.5,
    text: 'A fencing token that only goes up. And a resource that rejects the lower one.',
  },
  {
    from: 59.5,
    to: 66.0,
    text: 'Which is often a conditional update you already have, matching on a version.',
  },
  {
    from: 66.0,
    to: 72.5,
    text: 'Redlock takes a majority of independent Redis nodes, to lose the single point.',
  },
  {
    from: 72.5,
    to: 79.0,
    text: 'The critique: its safety rests on bounded clocks and bounded pauses, and neither is.',
  },
  {
    from: 79.0,
    to: 85.5,
    text: 'The decisive objection is simpler. It issues no token, so nothing catches a late write.',
  },
  {
    from: 85.5,
    to: 92.0,
    text: 'And before any of it: partition by key, and only one consumer ever touches that entity.',
  },
  {
    from: 92.0,
    to: 98.5,
    text: 'Or make the work idempotent. Or let the database arbitrate, as it already does.',
  },
  {
    from: 98.5,
    to: 105.0,
    text: 'Ask what breaks if two of these run at once. The answer picks the design.',
  },
];

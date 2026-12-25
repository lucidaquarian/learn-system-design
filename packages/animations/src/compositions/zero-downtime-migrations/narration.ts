import type { Cue } from '../../lib/narration';

/** Timed captions for the Zero-Downtime Data Migrations video. Seconds, in
 *  order, non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.4,
    text: 'A rolling deploy means the old build and the new one share one database for an hour.',
  },
  {
    from: 8.4,
    to: 14.4,
    text: 'So new code that reads a column which does not exist yet fails on its first request.',
  },
  {
    from: 14.4,
    to: 20.4,
    text: 'And dropping a column the old build still writes to fails every write it has left.',
  },
  {
    from: 20.4,
    to: 26.4,
    text: 'The database leads on the way in, and follows on the way out.',
  },
  {
    from: 26.4,
    to: 32.4,
    text: 'The risk in a schema change is not how long the statement takes.',
  },
  {
    from: 32.4,
    to: 38.4,
    text: 'A reporting scan holds its lock, the alter queues behind it, and every query queues behind the alter.',
  },
  {
    from: 38.4,
    to: 44.4,
    text: 'The table is frozen by a migration that would have taken two milliseconds.',
  },
  {
    from: 44.4,
    to: 49.4,
    text: 'So take a one-second lock timeout and retry, rather than waiting in that queue.',
  },
  {
    from: 49.4,
    to: 55.4,
    text: 'When the table really must be rewritten, a tool copies it in batches and swaps at the end.',
  },
  {
    from: 55.4,
    to: 61.4,
    text: 'Double the disk, double the writes, hours of running, and a brief lock at the swap.',
  },
  {
    from: 61.4,
    to: 68.4,
    text: 'The backfill walks key ranges, commits each batch, and records where it got to.',
  },
  {
    from: 68.4,
    to: 74.4,
    text: 'Then rollback. Additive changes reverse cheaply, as long as the code goes back first.',
  },
  {
    from: 74.4,
    to: 80.4,
    text: 'A backfill is never reversed. It is abandoned or resumed, and the rows it wrote are correct.',
  },
  {
    from: 80.4,
    to: 87.4,
    text: 'Dropping the old column is the one-way door. Rename it out of the way instead, and wait.',
  },
  {
    from: 87.4,
    to: 93.6,
    text: 'If this is killed at an arbitrary moment, is the system still correct, and can you just re-run it?',
  },
];

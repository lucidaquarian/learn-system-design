import type { Cue } from '../../lib/narration';

/** Timed captions for the Dual Writes and Backfills video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Two stores need the same fact, and there is no transaction around the two writes.',
  },
  {
    from: 8.0,
    to: 13.6,
    text: 'The second write fails. The caller saw success, and that row is behind for good.',
  },
  {
    from: 13.6,
    to: 19.0,
    text: 'Or the process dies between them, and there is no error anywhere to go and find.',
  },
  {
    from: 19.0,
    to: 26.4,
    text: 'Or two writers reach the two stores in opposite orders, and all four writes succeed.',
  },
  {
    from: 26.4,
    to: 32.0,
    text: 'The plan reads: backfill, dual write, verify, cut over. In that order it loses writes.',
  },
  {
    from: 32.0,
    to: 38.4,
    text: 'Every row that changes behind the scanner is stale, and the dual write is not on yet.',
  },
  {
    from: 38.4,
    to: 46.4,
    text: 'Turn the dual write on first, and the seam between the two becomes one instant you can check.',
  },
  {
    from: 46.4,
    to: 52.0,
    text: 'A backfill reads everything you have and writes everything you have, at your own customers.',
  },
  {
    from: 52.0,
    to: 57.0,
    text: 'So take the copy rate from live p99 or replica lag, not from a number somebody liked.',
  },
  {
    from: 57.0,
    to: 61.4,
    text: '1.2 billion rows at four thousand a second is three and a half days. That is normal.',
  },
  {
    from: 61.4,
    to: 67.4,
    text: 'One clean comparison only says the two stores agreed at an instant that has now passed.',
  },
  {
    from: 67.4,
    to: 73.4,
    text: 'Counts find missing ranges, checksums find different content, shadow reads test the read path.',
  },
  {
    from: 73.4,
    to: 78.0,
    text: 'Expect a small steady mismatch rate. You are watching for it to rise, or to cluster.',
  },
  {
    from: 78.0,
    to: 82.4,
    text: 'And classify before repairing: a write-path defect, a copy defect, or a race.',
  },
  {
    from: 82.4,
    to: 89.6,
    text: 'One repair script over all three makes them vanish together, and takes the evidence with them.',
  },
];

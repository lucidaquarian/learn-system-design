import type { Cue } from '../../lib/narration';

/** Timed captions for the Rebalancing Shards Without Downtime video.
 *  Seconds, in order, non-overlapping. Scene boundaries follow these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.5,
    text: 'The ring tells you which keys move. It says nothing about moving them.',
  },
  {
    from: 8.5,
    to: 15.0,
    text: 'Copying a billion rows is easy, provided nothing writes to them. Something always does.',
  },
  {
    from: 15.0,
    to: 21.5,
    text: 'So every live move is two mechanisms: a stream from now on, and a bulk copy of the past.',
  },
  { from: 21.5, to: 28.0, text: 'The whole correctness argument is about the seam between them.' },
  {
    from: 28.0,
    to: 34.5,
    text: 'Turn on writing to both sides first. Then copy the history behind it.',
  },
  {
    from: 34.5,
    to: 41.0,
    text: 'The seam is then a fixed moment, which is a thing you can reason about.',
  },
  {
    from: 41.0,
    to: 47.5,
    text: 'Backfill first and the seam moves: rows written behind the scanner are simply lost.',
  },
  {
    from: 47.5,
    to: 54.0,
    text: 'A backfill is an unbounded scan feeding an unbounded write stream.',
  },
  {
    from: 54.0,
    to: 60.5,
    text: 'Budget it from headroom. Pick the latency you will not exceed, and copy at whatever fits.',
  },
  {
    from: 60.5,
    to: 67.0,
    text: 'Four days that nobody notices is a success. Six hours that raise p99 is not.',
  },
  {
    from: 67.0,
    to: 73.5,
    text: 'Then verify: row counts per range, checksums per range, and shadow reads.',
  },
  {
    from: 73.5,
    to: 80.0,
    text: 'Shadow reads are the only check that uses the real query path and the real keys.',
  },
  {
    from: 80.0,
    to: 86.5,
    text: 'Cut the reads over by range, so a mistake is found on one per cent of the traffic.',
  },
  {
    from: 86.5,
    to: 93.0,
    text: 'Up to here, everything is reversible with a configuration change.',
  },
  {
    from: 93.0,
    to: 99.5,
    text: 'The moment dual writes stop the old copy rots, and going back means migrating in reverse.',
  },
  { from: 99.5, to: 106.0, text: 'And turning off a dual write looks exactly like cleanup.' },
  {
    from: 106.0,
    to: 112.0,
    text: 'At any moment, ask: which phase am I in, and what does going back cost from here?',
  },
];

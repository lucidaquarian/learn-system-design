import type { Cue } from '../../lib/narration';

/** Timed captions for the Lakehouses and Open Table Formats video. Seconds,
 *  in order, non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.4,
    text: 'Sum the order totals by region. Nine minutes, and checkout slows to a crawl.',
  },
  {
    from: 8.4,
    to: 14.4,
    text: 'A read replica moves the damage. The query still takes nine minutes.',
  },
  {
    from: 14.4,
    to: 21.4,
    text: 'The table has sixty columns. The query names two.',
  },
  {
    from: 21.4,
    to: 28.4,
    text: 'Stored by row, reading those two means reading every page and discarding most of it.',
  },
  {
    from: 28.4,
    to: 35.4,
    text: 'Store each column together instead, and the same query touches two of them.',
  },
  {
    from: 35.4,
    to: 42.4,
    text: 'Then like sits beside like, so it compresses five to twenty times.',
  },
  {
    from: 42.4,
    to: 48.4,
    text: 'And each chunk records its minimum and maximum, so whole files are skipped unread.',
  },
  {
    from: 48.4,
    to: 55.4,
    text: 'The mirror image is that one whole row now takes sixty reads. That is the trade.',
  },
  {
    from: 55.4,
    to: 62.4,
    text: 'Writing those files into a bucket gives you a directory, not a table.',
  },
  {
    from: 62.4,
    to: 69.4,
    text: 'Two writers collide, and a reader listing mid-write sees half a commit.',
  },
  {
    from: 69.4,
    to: 76.4,
    text: 'A table format keeps metadata beside the data and swaps a pointer atomically.',
  },
  {
    from: 76.4,
    to: 83.4,
    text: 'Which buys snapshots, time travel, schema changes by column id, and row-level deletes.',
  },
  {
    from: 83.4,
    to: 90.4,
    text: 'The catalog says where that pointer is, and shares it between engines.',
  },
  {
    from: 90.4,
    to: 97.4,
    text: 'One copy of the data, read by Spark, Trino and DuckDB, with no export step.',
  },
  {
    from: 97.4,
    to: 103.8,
    text: 'Then keep the boundary honest, and let each store do what its layout makes cheap.',
  },
];

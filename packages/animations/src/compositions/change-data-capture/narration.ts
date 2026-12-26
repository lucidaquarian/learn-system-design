import type { Cue } from '../../lib/narration';

/** Timed captions for the Change Data Capture video. Seconds, in order,
 *  non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.4,
    text: 'Write the row, then publish the event. Two writes, no transaction.',
  },
  {
    from: 8.4,
    to: 14.4,
    text: 'The process dies between them and the change is one nobody hears about.',
  },
  {
    from: 14.4,
    to: 20.4,
    text: 'Or the publish lands and the transaction rolls back, which is worse.',
  },
  {
    from: 20.4,
    to: 26.4,
    text: 'Retrying cannot help: neither side knows what the other did.',
  },
  {
    from: 26.4,
    to: 33.4,
    text: 'So make the row the only write, and derive the event from the database’s own log.',
  },
  {
    from: 33.4,
    to: 40.4,
    text: 'A connector follows the log like a replica and publishes every committed change.',
  },
  {
    from: 40.4,
    to: 47.4,
    text: 'The alternative is polling a timestamp column, which is cheap and misses four things.',
  },
  { from: 47.4, to: 52.4, text: 'Deletes, because a removed row matches no query.' },
  { from: 52.4, to: 57.4, text: 'Intermediate states, because three updates become one.' },
  { from: 57.4, to: 62.4, text: 'Writes that forgot to set the column at all.' },
  {
    from: 62.4,
    to: 68.4,
    text: 'And commit order, because a slow transaction commits behind a poll already taken.',
  },
  {
    from: 68.4,
    to: 75.4,
    text: 'The log starts now, so the rows that already exist have to be backfilled.',
  },
  {
    from: 75.4,
    to: 82.4,
    text: 'And the table has become an interface: rename a column and somebody else breaks.',
  },
  {
    from: 82.4,
    to: 88.4,
    text: 'An outbox keeps the schema private, because the application names the event.',
  },
  {
    from: 88.4,
    to: 95.0,
    text: 'Use capture to move data, an outbox to announce events, and make consumers idempotent.',
  },
];

import type { Cue } from '../../lib/narration';

/** Timed captions for the Pagination, Filtering, and Large Result Sets video.
 *  Seconds, in order, non-overlapping. Total run time must land between 45 and
 *  120 seconds.
 *
 *  Cues 1-6 are one scene: the same table, read first by offset and then by
 *  seek. The table is never rebuilt. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Four hundred thousand orders, twenty at a time. Page one comes back in four milliseconds.',
  },
  {
    from: 8.0,
    to: 14.5,
    text: 'Offset pagination asks the database to skip rows. It cannot jump; it has to walk them.',
  },
  {
    from: 14.5,
    to: 21.0,
    text: 'By page fifteen thousand it produces three hundred thousand rows and throws all but twenty away.',
  },
  {
    from: 21.0,
    to: 27.5,
    text: 'Cost is linear in the offset, so walking the whole list is quadratic in its length.',
  },
  {
    from: 27.5,
    to: 34.0,
    text: 'Keyset pagination asks a different question: give me the rows after this one.',
  },
  {
    from: 34.0,
    to: 40.5,
    text: 'That is a seek and twenty rows. Page fifteen thousand costs what page one costs.',
  },
  {
    from: 40.5,
    to: 46.5,
    text: 'The caller gets an opaque token, because anything they can see you can no longer change.',
  },
  {
    from: 46.5,
    to: 53.5,
    text: 'It carries the last row position, the sort order, a fingerprint of the filters, and a version.',
  },
  {
    from: 53.5,
    to: 60.0,
    text: 'Meanwhile the table is still being written to.',
  },
  {
    from: 60.0,
    to: 66.5,
    text: 'Insert one row and offset pagination repeats a row. Delete one and it skips a row for ever.',
  },
  {
    from: 66.5,
    to: 73.0,
    text: 'A cursor names a position in the data, so inserts elsewhere do not move it.',
  },
  {
    from: 73.0,
    to: 79.5,
    text: 'Then bound it. A maximum page size, filters only on indexed columns, a time window.',
  },
  {
    from: 79.5,
    to: 86.0,
    text: 'And a cost budget per caller, because one expensive request is not one cheap one.',
  },
  {
    from: 86.0,
    to: 92.5,
    text: 'Ask what this costs on your largest account, and what stops it being asked for twice a second.',
  },
];

import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the Relational, Document, Wide-Column, Key-Value video.
 * Seconds, in order, non-overlapping. The scene boundaries in index.tsx are
 * keyed to these, so moving a cue means checking the scene it belongs to.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.0,
    text: 'Three requirements land in the same week: a catalogue, a feed, and a session store.',
  },
  {
    from: 7.0,
    to: 12.6,
    text: 'The argument starts at SQL or NoSQL, which is a question about marketing.',
  },
  {
    from: 12.6,
    to: 18.6,
    text: 'There are four families, and each one is a data model. The model is the whole difference.',
  },
  {
    from: 18.6,
    to: 25.0,
    text: 'Relational: typed rows, joins at query time, and a question nobody planned for is still answerable.',
  },
  {
    from: 25.0,
    to: 31.0,
    text: 'Document: self-describing records, read and written whole, and no two need match.',
  },
  {
    from: 31.0,
    to: 37.5,
    text: 'Wide-column: a partition key, rows held in clustering order, and writes that cost almost nothing.',
  },
  {
    from: 37.5,
    to: 43.5,
    text: 'Key-value: get, put, delete. The store never looks inside the value.',
  },
  {
    from: 43.5,
    to: 49.5,
    text: 'Write down your three highest-volume queries. They already name the family.',
  },
  { from: 49.5, to: 55.5, text: 'Leaving relational costs three things, and they go together.' },
  {
    from: 55.5,
    to: 61.0,
    text: 'No joins, so you copy the data, and you own both copies forever.',
  },
  {
    from: 61.0,
    to: 66.5,
    text: 'Enforce uniqueness yourself and it becomes a race inside your application.',
  },
  { from: 66.5, to: 72.0, text: 'No ad-hoc queries: a new question means a new write path.' },
  {
    from: 72.0,
    to: 79.0,
    text: 'And the scaling claim is backwards. A key lookup is answered by one partition.',
  },
  {
    from: 79.0,
    to: 85.5,
    text: 'A join has to ask every shard. Refusing joins is what made sharding easy.',
  },
  {
    from: 85.5,
    to: 92.0,
    text: 'So ask which of your queries must be answered from a single partition.',
  },
];

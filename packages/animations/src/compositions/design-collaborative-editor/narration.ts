import type { Cue } from '../../lib/narration';

/** Timed captions for the Design a Collaborative Editor video. Seconds, in
 *  order, non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.0, text: 'A document holds A B C, and two people act at the same instant.' },
  { from: 8.0, to: 13.5, text: 'Ana inserts X at position one. Ben deletes position one.' },
  {
    from: 13.5,
    to: 20.0,
    text: 'Each applies the other change as it was sent, and the two documents need not agree.',
  },
  {
    from: 20.0,
    to: 26.0,
    text: 'In a key-value store you pick a winner. Here a winner means losing somebody typing.',
  },
  {
    from: 26.0,
    to: 34.0,
    text: 'So the requirement is not only convergence. Every edit has to survive, recognisably.',
  },
  {
    from: 34.0,
    to: 40.0,
    text: 'Operational transformation keeps the edit small and fixes its coordinates on arrival.',
  },
  {
    from: 40.0,
    to: 46.0,
    text: 'The delete becomes a delete at position two, because an insert shifted everything along.',
  },
  {
    from: 46.0,
    to: 52.0,
    text: 'Operations stay tiny, and the correctness lives in transforms that are hard to write.',
  },
  { from: 52.0, to: 58.0, text: 'A CRDT gives every character an identity that never moves.' },
  {
    from: 58.0,
    to: 63.0,
    text: 'An insert says: between this id and that one - true whatever else happened.',
  },
  {
    from: 63.0,
    to: 68.0,
    text: 'Convergence comes from the structure. The cost is metadata, tombstones and odd merges.',
  },
  { from: 68.0, to: 74.0, text: 'Cursors look like part of the same stream, and must not travel on it.' },
  {
    from: 74.0,
    to: 79.0,
    text: 'Presence is worthless in a second, and arrives ten times as fast as typing does.',
  },
  {
    from: 79.0,
    to: 84.0,
    text: "Put it behind the document's ordering and a burst of mouse movement delays somebody's typing.",
  },
  {
    from: 84.0,
    to: 90.0,
    text: 'An editor that works offline is a replica that has diverged, and reconnecting is a merge.',
  },
  {
    from: 90.0,
    to: 96.0,
    text: 'A week of queued edits, a section someone else deleted, and intent that cannot be merged.',
  },
  {
    from: 96.0,
    to: 103.0,
    text: 'Ask which edits are concurrent, and what happens to a client offline for a month.',
  },
];

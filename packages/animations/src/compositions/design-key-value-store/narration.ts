import type { Cue } from '../../lib/narration';

/** Timed captions for the Design a Distributed Key-Value Store video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these, so changing a cue
 *  means checking the scene it belongs to. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Forty million carts, and one requirement: never tell a customer their cart is unavailable.',
  },
  {
    from: 8.0,
    to: 13.0,
    text: 'The network will partition anyway, so the design chooses where the inconsistency goes.',
  },
  { from: 13.0, to: 17.5, text: 'Get, put and delete by key. Nothing that needs two nodes to agree.' },
  { from: 17.5, to: 23.0, text: 'Hash the key onto a ring, and hash the nodes onto the same ring.' },
  {
    from: 23.0,
    to: 29.0,
    text: 'A key belongs to the first node clockwise. Nothing in that rule counts the nodes.',
  },
  { from: 29.0, to: 35.0, text: 'Keep walking for the copies: the next three distinct machines.' },
  {
    from: 35.0,
    to: 41.0,
    text: 'Distinct is load-bearing. Two positions on one machine is one copy with extra steps.',
  },
  { from: 41.0, to: 47.0, text: 'A write waits for W replicas. A read asks R of them.' },
  {
    from: 47.0,
    to: 53.0,
    text: 'When R plus W exceeds N, every read set shares a replica with every write set.',
  },
  {
    from: 53.0,
    to: 59.0,
    text: 'Two and two on five replicas is four. It looks like a quorum, and nothing warns you.',
  },
  {
    from: 59.0,
    to: 65.0,
    text: 'Now two clients write the same cart during a partition. Both are acknowledged.',
  },
  {
    from: 65.0,
    to: 71.0,
    text: 'Last-write-wins keeps the larger timestamp, which is the faster clock, not the later event.',
  },
  {
    from: 71.0,
    to: 79.0,
    text: 'A vector clock tells descended-from from concurrent, and keeps both for the application to merge.',
  },
  { from: 79.0, to: 85.0, text: 'Three mechanisms are what make "eventually" actually happen.' },
  {
    from: 85.0,
    to: 91.0,
    text: 'A hint held for a node that was down, and a repair written back when a read disagrees.',
  },
  {
    from: 91.0,
    to: 97.0,
    text: 'Then merkle trees, so two replicas compare root hashes instead of a million keys.',
  },
  {
    from: 97.0,
    to: 103.0,
    text: 'So the question is whether the application can merge two versions of this value.',
  },
];

import type { Cue } from '../../lib/narration';

/** Timed captions for the Design a Distributed File Store video. Seconds, in
 *  order, non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.5,
    text: 'Ask what a file store holds and it sounds like one thing. Size it and it splits in two.',
  },
  {
    from: 8.5,
    to: 15,
    text: 'Fifty billion small metadata records, with relationships, ordering and transactions.',
  },
  {
    from: 15,
    to: 21.5,
    text: 'And four hundred terabytes a day of large immutable blobs, addressed by key.',
  },
  {
    from: 21.5,
    to: 28,
    text: 'One scales with operations, the other with bytes. They should not share a store.',
  },
  {
    from: 28,
    to: 34.5,
    text: 'Split every file into chunks, and four things fall out of that one decision.',
  },
  {
    from: 34.5,
    to: 41,
    text: 'Resume at a chunk boundary, transfer in parallel, and rewrite only what changed.',
  },
  {
    from: 41,
    to: 48,
    text: 'Name each chunk by the hash of its contents, and identical chunks are the same object.',
  },
  {
    from: 48,
    to: 55,
    text: 'How much that saves depends entirely on the corpus - and knowing that is the answer.',
  },
  {
    from: 55,
    to: 62,
    text: 'Three copies is simple, fast to read and fast to repair, at three times the bytes.',
  },
  {
    from: 62,
    to: 69,
    text: 'Ten data fragments and four parity tolerate any four losses, at one point four times.',
  },
  {
    from: 69,
    to: 76,
    text: 'What that costs is the read path and the repair, so replicate hot and encode cold.',
  },
  {
    from: 76,
    to: 83,
    text: 'The difficulty is on the client. A cursor over the change log makes sync incremental.',
  },
  {
    from: 83,
    to: 90,
    text: 'There is no correct automatic merge, so never silently discard a version. Keep both.',
  },
  {
    from: 90,
    to: 97.5,
    text: 'Upload every chunk, then commit the metadata. The commit is the only visible transition.',
  },
  {
    from: 97.5,
    to: 104.5,
    text: 'So ask which part scales with bytes, which with operations, and what sharing them would cost.',
  },
];

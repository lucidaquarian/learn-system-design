import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the quorums video. Seconds, in order, non-overlapping.
 * The scene timings in index.tsx are keyed to these.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'No leader to ask. Every replica takes writes, and every one can answer reads.',
  },
  {
    from: 8.0,
    to: 14.0,
    text: 'So the client picks three numbers: how many hold it, how many ack, how many answer.',
  },
  {
    from: 14.0,
    to: 20.0,
    text: 'If the write set and the read set share no replica, the read can miss the write.',
  },
  { from: 20.0, to: 26.0, text: 'R plus W greater than N is what forces them to overlap.' },
  {
    from: 26.0,
    to: 32.0,
    text: 'Three and three on five replicas: six beats five, so they always share one.',
  },
  {
    from: 32.0,
    to: 38.5,
    text: 'That one replica holds the newest version. The client still has to pick it by version.',
  },
  {
    from: 38.5,
    to: 45.0,
    text: 'Two and two looks like a quorum and is not. Four is not greater than five.',
  },
  {
    from: 45.0,
    to: 51.5,
    text: 'The read set misses the write entirely, and nothing anywhere warns you.',
  },
  {
    from: 51.5,
    to: 58.0,
    text: 'Write to all five, read from one: reads are a single hop and always current.',
  },
  {
    from: 58.0,
    to: 64.0,
    text: 'But one replica down now stops every write. The cost moved, it did not go.',
  },
  {
    from: 64.0,
    to: 70.0,
    text: 'Replicas that missed a write catch up three ways: read repair, anti-entropy, hints.',
  },
  {
    from: 70.0,
    to: 77.0,
    text: 'A sloppy quorum counts a hint toward W, so writes survive an outage.',
  },
  {
    from: 77.0,
    to: 83.5,
    text: 'And the overlap guarantee goes with it: the write sits on a node that does not own the key.',
  },
  {
    from: 83.5,
    to: 90.0,
    text: 'A quorum is not linearizability. Two writes can both reach one, and nothing orders them.',
  },
  {
    from: 90.0,
    to: 96.5,
    text: 'Read the configuration as a sentence: what can be down, and who wins a race?',
  },
];

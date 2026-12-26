import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the Raft video. Seconds, in order, non-overlapping. The
 * scene timings in index.tsx are keyed to these, so changing a cue means
 * checking the scene it belongs to.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Three machines, one configuration value. One says db-a. Two say db-b.',
  },
  { from: 8.0, to: 13.0, text: 'Their clocks disagree, so "which is newest" is not answerable.' },
  {
    from: 13.0,
    to: 19.0,
    text: 'Consensus is the family of algorithms that gets one answer out of this.',
  },
  {
    from: 19.0,
    to: 25.0,
    text: 'Raft stops them deciding together. One node proposes, and the rest copy it.',
  },
  {
    from: 25.0,
    to: 31.0,
    text: 'A term is a counter that only goes up, with at most one leader in each.',
  },
  {
    from: 31.0,
    to: 37.0,
    text: 'The leader sends heartbeats, and every one of them resets a follower timer.',
  },
  {
    from: 37.0,
    to: 43.0,
    text: 'Stop the heartbeats and the timers climb, each at its own random rate.',
  },
  {
    from: 43.0,
    to: 50.0,
    text: 'One node gets there first, raises the term, and asks. A majority makes it leader.',
  },
  { from: 50.0, to: 56.0, text: 'A write is an entry at the end of a log, not a value in a box.' },
  {
    from: 56.0,
    to: 62.0,
    text: 'The leader appends it and ships it to the followers. It counts for nothing yet.',
  },
  {
    from: 62.0,
    to: 67.0,
    text: 'Once a majority have written it down, the commit index moves past it.',
  },
  { from: 67.0, to: 72.0, text: 'Only then may it be applied. Durable first, applied second.' },
  { from: 72.0, to: 78.0, text: 'Now cut the cluster, three nodes against two.' },
  {
    from: 78.0,
    to: 84.0,
    text: 'The three carry on committing. The two campaign and collect two votes out of five.',
  },
  {
    from: 84.0,
    to: 88.0,
    text: 'Nobody tells them to stop. They simply never reach the threshold.',
  },
  {
    from: 88.0,
    to: 94.0,
    text: 'Every write costs a round trip to a majority, and a disk flush on each of them.',
  },
  {
    from: 94.0,
    to: 100.0,
    text: 'So a consensus store holds kilobytes of metadata, not your data path.',
  },
  {
    from: 100.0,
    to: 105.5,
    text: 'Does this need everyone to agree, or only to not be lost?',
  },
];

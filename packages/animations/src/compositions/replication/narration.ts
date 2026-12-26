import type { Cue } from '../../lib/narration';

/** Timed captions for the Replication video. Seconds, in order,
 *  non-overlapping. The scene boundaries in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'A user saves their name, the page reloads, and the old name is back.',
  },
  {
    from: 8.0,
    to: 13.0,
    text: 'Nothing failed. The read went to a replica that had not caught up.',
  },
  {
    from: 13.0,
    to: 19.0,
    text: 'One node takes the writes and ships an ordered log to the others.',
  },
  {
    from: 19.0,
    to: 25.5,
    text: 'Five replicas give you five times the reads, and nothing at all for writes.',
  },
  {
    from: 25.5,
    to: 32.0,
    text: 'What they do give you is somewhere for the data to be when a disk dies.',
  },
  { from: 32.0, to: 38.5, text: 'The real decision is what the acknowledgement waits for.' },
  {
    from: 38.5,
    to: 45.0,
    text: 'Asynchronous answers at once. It promises only that one machine has your write.',
  },
  {
    from: 45.0,
    to: 52.0,
    text: 'Semi-synchronous waits for one follower, so no single slow replica can block you.',
  },
  {
    from: 52.0,
    to: 58.5,
    text: 'Fully synchronous waits for all of them, at the speed of the slowest.',
  },
  {
    from: 58.5,
    to: 65.0,
    text: 'Replication lag is how far behind a follower is. Milliseconds, until it is minutes.',
  },
  {
    from: 65.0,
    to: 71.5,
    text: 'Now the leader dies. The writes it acknowledged but never shipped are gone.',
  },
  {
    from: 71.5,
    to: 78.0,
    text: 'Promote the most caught-up follower. Anything else is choosing to lose more.',
  },
  {
    from: 78.0,
    to: 84.5,
    text: 'If the old leader returns holding writes nobody has, those writes are discarded.',
  },
  { from: 84.5, to: 91.0, text: 'Durability here is a setting, not a property of the database.' },
  {
    from: 91.0,
    to: 97.0,
    text: 'Ask how far behind a follower can be, and what happens to the writes in that gap.',
  },
];

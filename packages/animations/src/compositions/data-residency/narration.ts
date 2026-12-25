import type { Cue } from '../../lib/narration';

/** Timed captions for the Data Residency and Compliance Boundaries video. Seconds,
 *  in order, non-overlapping. Total run time must land between 45 and 120 seconds.
 *
 *  Scene boundaries in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 9.0,
    text: 'Cheap, fast and global, or able to prove where every byte of a customer has been.',
  },
  {
    from: 9.0,
    to: 15.5,
    text: 'You cannot have both at full strength. But the usual mistake is not choosing a side.',
  },
  {
    from: 15.5,
    to: 22.0,
    text: 'It is applying the expensive side to all of your data, when the rule covers a fraction.',
  },
  {
    from: 22.0,
    to: 28.5,
    text: 'So classify before you partition. Band one is the personal data the rule names.',
  },
  {
    from: 28.5,
    to: 35.0,
    text: 'Band two is anything derived from it that still identifies someone. This is where teams get caught.',
  },
  {
    from: 35.0,
    to: 41.5,
    text: 'The obligation follows the information, not the table it started in.',
  },
  {
    from: 41.5,
    to: 48.0,
    text: 'Band three is catalogues, flags, config and aggregates with no person in them. That can be global.',
  },
  {
    from: 48.0,
    to: 54.5,
    text: 'Then partition: a stack per region, and a router that knows which one holds this account.',
  },
  {
    from: 54.5,
    to: 61.0,
    text: 'That lookup has to work before you know who the user is, so it is the one global table.',
  },
  {
    from: 61.0,
    to: 67.5,
    text: 'Keep it to an account and a region, and design cross-region writes away rather than handling them.',
  },
  {
    from: 67.5,
    to: 74.0,
    text: 'And global features stop being global. One search index over everyone is a copy in one region.',
  },
  {
    from: 74.0,
    to: 80.5,
    text: 'Index per region, or index only the fields with nobody in them, and resolve the rest in region.',
  },
  {
    from: 80.5,
    to: 87.0,
    text: 'Then someone asks to be erased, and the rows are the easy part.',
  },
  {
    from: 87.0,
    to: 93.5,
    text: 'It reached a replica, an index, a cache, a warehouse, your logs, and an immutable backup.',
  },
  {
    from: 93.5,
    to: 100.0,
    text: 'Track every copy and delete from each, or encrypt per subject and destroy the key.',
  },
  {
    from: 100.0,
    to: 106.5,
    text: 'A deleted flag on a row that still holds the data is hiding, not erasing.',
  },
  {
    from: 106.5,
    to: 113.0,
    text: 'Make region a parameter everywhere, never a branch, so the next one is configuration.',
  },
  {
    from: 113.0,
    to: 119.0,
    text: 'Residency is a data-flow problem in a legal costume. Know the flows and the architecture follows.',
  },
];

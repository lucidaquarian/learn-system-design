import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the What a Database Does video. Seconds, in order,
 * non-overlapping. The scene boundaries in index.tsx are keyed to these.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.5,
    text: 'Orders in a file. Read the file, append an order, write it back. It works.',
  },
  {
    from: 7.5,
    to: 13.0,
    text: 'Until two requests do it at once. Both read. Both append. Both write.',
  },
  { from: 13.0, to: 16.5, text: 'One order no longer exists, and nobody was told.' },
  { from: 16.5, to: 22.0, text: 'Now the process dies halfway through saving the file.' },
  {
    from: 22.0,
    to: 27.0,
    text: 'What is on disk is not the old file, and not the new one. It is half a file.',
  },
  { from: 27.0, to: 32.5, text: 'The file is nine hundred megabytes now, and you want one order.' },
  {
    from: 32.5,
    to: 38.0,
    text: 'With no index you read every record. That is a full table scan.',
  },
  {
    from: 38.0,
    to: 44.0,
    text: 'An index is a second structure that turns reading everything into one lookup.',
  },
  {
    from: 44.0,
    to: 47.5,
    text: 'It is a bet that you read this way far more often than you write.',
  },
  {
    from: 47.5,
    to: 53.0,
    text: 'A database is a program that owns its files and promises what a file cannot.',
  },
  {
    from: 53.0,
    to: 59.5,
    text: 'Writing to a file usually lands in memory and returns before the bytes reach the disk.',
  },
  {
    from: 59.5,
    to: 65.5,
    text: 'fsync waits for the hardware. It is slow, and durability is what it buys.',
  },
  {
    from: 65.5,
    to: 70.0,
    text: 'So databases sync one small log first, and update the real data afterwards.',
  },
  {
    from: 70.0,
    to: 76.0,
    text: 'Last: move money between two accounts, and there are two changes.',
  },
  {
    from: 76.0,
    to: 82.0,
    text: 'A crash between them destroys money. Neither order of the two is safe on its own.',
  },
  {
    from: 82.0,
    to: 87.5,
    text: 'A transaction makes them one unit: all of the changes, or none of them.',
  },
  { from: 87.5, to: 93.5, text: 'Four promises. A plain file makes none of them.' },
];

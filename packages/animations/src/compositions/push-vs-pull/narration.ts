import type { Cue } from '../../lib/narration';

/** Timed captions for the Push, Pull, and Fan-out Strategies video. Seconds,
 *  in order, non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  { from: 2.4, to: 7.4, text: 'Someone posts. Their followers should see it.' },
  {
    from: 7.4,
    to: 13.4,
    text: 'The question hiding in that sentence is when the distribution happens.',
  },
  {
    from: 13.4,
    to: 19.4,
    text: 'Fan out on write, and a copy goes into every follower’s own timeline.',
  },
  { from: 19.4, to: 25.4, text: 'Then a read is one query against one list. Reads are free.' },
  {
    from: 25.4,
    to: 31.4,
    text: 'Fan out on read, and the post is written once and gathered at query time.',
  },
  {
    from: 31.4,
    to: 38.4,
    text: 'Writes are free, and a user following two thousand accounts pays on every refresh.',
  },
  {
    from: 38.4,
    to: 45.4,
    text: 'So the ratio decides: how many times is this read, and by how many people?',
  },
  {
    from: 45.4,
    to: 51.4,
    text: 'Which works until one account has forty million followers.',
  },
  {
    from: 51.4,
    to: 58.4,
    text: 'Forty million inserts in a burst, delaying everybody else behind them.',
  },
  {
    from: 58.4,
    to: 65.4,
    text: 'And most of those timelines are never read before the post has scrolled away.',
  },
  {
    from: 65.4,
    to: 72.4,
    text: 'So every large feed does both: pre-built for ordinary accounts, merged for the tail.',
  },
  {
    from: 72.4,
    to: 79.4,
    text: 'The same question returns between server and client, and polling wins more often than you think.',
  },
  {
    from: 79.4,
    to: 86.4,
    text: 'Polling coalesces. A push channel delivers forty values and the client keeps one.',
  },
  {
    from: 86.4,
    to: 93.4,
    text: 'And a pushed view drifts: an hour of downtime leaves a hole nothing will notice.',
  },
  {
    from: 93.4,
    to: 99.6,
    text: 'So build the backfill before you need it, and sample it against the source.',
  },
];

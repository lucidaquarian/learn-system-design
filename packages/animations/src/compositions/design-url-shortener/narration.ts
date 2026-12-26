import type { Cue } from '../../lib/narration';

/** Timed captions for the Design a URL Shortener video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.5,
    text: 'One table, one write path, one read path. The smallest capstone in the course.',
  },
  {
    from: 7.5,
    to: 13,
    text: 'Ten million new links a day is a hundred and twenty writes a second. One ordinary database.',
  },
  {
    from: 13,
    to: 19,
    text: 'A hundred follows per link makes twelve thousand reads a second, and thirty-six thousand at peak.',
  },
  {
    from: 19,
    to: 26,
    text: 'That one ratio chooses the cache, the redirect, and the replication. Everything else follows it.',
  },
  { from: 26, to: 32, text: 'The key itself is six or seven characters of base62.' },
  {
    from: 32,
    to: 38.5,
    text: 'A counter never collides, but its keys can be enumerated in order.',
  },
  {
    from: 38.5,
    to: 45,
    text: 'A hash is stateless, but collisions put a consistent read in front of every write.',
  },
  {
    from: 45,
    to: 54,
    text: 'Pre-generated keys move the uniqueness work off the write path, and can run dry under a burst.',
  },
  { from: 54, to: 60, text: 'A follow is a cache in front of a key-value lookup.' },
  {
    from: 60,
    to: 66.5,
    text: 'Cache the misses too, or scanning the keyspace is a free attack.',
  },
  {
    from: 66.5,
    to: 73,
    text: 'A permanent redirect is cached by the browser, so the next follow never reaches you.',
  },
  {
    from: 73,
    to: 80,
    text: 'A temporary one costs a request every time, and buys counting and the ability to switch a link off.',
  },
  {
    from: 80,
    to: 86,
    text: 'Which matters, because a shortener hides the destination from the person clicking.',
  },
  {
    from: 86,
    to: 92.5,
    text: 'Rate-limit creation, re-check destinations, and keep the switch that turns a link off.',
  },
  {
    from: 92.5,
    to: 99,
    text: 'One number did all of that work. Ask which number is doing it in your design.',
  },
];

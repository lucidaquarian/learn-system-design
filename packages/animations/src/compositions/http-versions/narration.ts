import type { Cue } from '../../lib/narration';

/** Timed captions for the HTTP/1.1 vs 2 vs 3 video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'A page splits into many small files. On a fast network, fine. On a phone on a train, much worse.',
  },
  {
    from: 8.0,
    to: 14.0,
    text: 'HTTP one point one carries one response per connection, and then the next.',
  },
  { from: 14.0, to: 20.0, text: 'So a browser opens about six, and everything else queues behind them.' },
  {
    from: 20.0,
    to: 26.5,
    text: 'Which is why we sharded hostnames, packed sprites, and bundled everything together.',
  },
  {
    from: 26.5,
    to: 33.0,
    text: 'HTTP two interleaves. One connection, many streams, responses back in any order.',
  },
  {
    from: 33.0,
    to: 39.5,
    text: 'Headers are compressed against a shared table, so the same long cookie is sent once.',
  },
  {
    from: 39.5,
    to: 46.0,
    text: 'Now sharding hurts: each extra host is another connection and a smaller table.',
  },
  {
    from: 46.0,
    to: 52.5,
    text: 'But TCP still delivers bytes in order, so one lost packet stalls every stream on that connection.',
  },
  { from: 52.5, to: 59.0, text: 'HTTP three moves to QUIC, which tracks loss one stream at a time.' },
  {
    from: 59.0,
    to: 65.5,
    text: 'A missing packet now delays one stream. That is the reason HTTP three exists.',
  },
  {
    from: 65.5,
    to: 72.0,
    text: 'A new connection costs one round trip, and moving from wi-fi to mobile no longer breaks it.',
  },
  {
    from: 72.0,
    to: 78.5,
    text: 'So find out what you are actually serving, then stop sharding and bundle for compression.',
  },
  {
    from: 78.5,
    to: 85.0,
    text: 'And no version removes a round trip your own design made sequential.',
  },
  {
    from: 85.0,
    to: 91.0,
    text: 'Ask it of every asset change: fewer round trips, or only fewer requests?',
  },
];

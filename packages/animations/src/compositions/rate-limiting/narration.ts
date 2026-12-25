import type { Cue } from '../../lib/narration';

/** Timed captions for the Rate Limiting Algorithms video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these, so
 *  changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  { from: 2.4, to: 7.6, text: 'A limit of ten requests per ten seconds, and four ways to mean it.' },
  {
    from: 7.6,
    to: 13.4,
    text: 'A fixed window counts against the clock and resets on the boundary.',
  },
  {
    from: 13.4,
    to: 19.6,
    text: 'So a caller spends one window at the end and the next at the start. Twenty in two seconds.',
  },
  {
    from: 19.6,
    to: 25.0,
    text: 'A sliding window counts the trailing ten seconds, so the limit holds at every instant.',
  },
  {
    from: 25.0,
    to: 30.4,
    text: 'A token bucket refills steadily. A leaky bucket admits at a fixed rate, whatever arrives.',
  },
  {
    from: 30.4,
    to: 36.4,
    text: 'Those two differ on a burst from a client that has been idle.',
  },
  {
    from: 36.4,
    to: 41.4,
    text: 'The token bucket spends the whole balance at once. That is burst tolerance.',
  },
  {
    from: 41.4,
    to: 46.4,
    text: 'The leaky bucket releases one a second and holds the rest. That is smoothing, and it is delay.',
  },
  {
    from: 46.4,
    to: 52.4,
    text: 'Now put the limiter on three gateways. One shared counter is exact, and costs a round trip every request.',
  },
  {
    from: 52.4,
    to: 58.4,
    text: 'A counter on each gateway costs nothing, and holds the limit only on average.',
  },
  {
    from: 58.4,
    to: 64.4,
    text: 'Most production limiters are approximate on purpose. The approximation is the design.',
  },
  {
    from: 64.4,
    to: 70.4,
    text: 'Then decide what you count. A user, an address, a key, a tenant.',
  },
  {
    from: 70.4,
    to: 76.4,
    text: 'An address puts a whole office in one bucket. A key is shared by a customer’s entire fleet.',
  },
  {
    from: 76.4,
    to: 82.4,
    text: 'And when requests are not equal, count cost rather than requests.',
  },
  {
    from: 82.4,
    to: 90.4,
    text: 'Whatever you count, say so: 429, with a Retry-After the caller can obey.',
  },
  {
    from: 90.4,
    to: 97.4,
    text: 'Ask what a caller is allowed to do in the worst second, not the average one.',
  },
];

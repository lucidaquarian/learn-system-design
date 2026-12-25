import type { Cue } from '../../lib/narration';

/** Timed captions for the WebSockets, SSE, and Long Polling video. Seconds, in
 *  order, non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.5,
    text: 'The web was built around the client asking. Push means something is held open instead.',
  },
  {
    from: 8.5,
    to: 15.0,
    text: 'Long polling: the client asks, and the server simply does not answer until it has something.',
  },
  {
    from: 15.0,
    to: 21.5,
    text: 'It works through anything, because to every proxy in the path it is an ordinary slow request.',
  },
  {
    from: 21.5,
    to: 28.0,
    text: 'But each message costs a whole request cycle, and between them is a gap where nobody is listening.',
  },
  {
    from: 28.0,
    to: 34.5,
    text: 'Server-sent events hold the response instead: one request, and the server keeps writing to it.',
  },
  {
    from: 34.5,
    to: 41.0,
    text: 'One direction only, still plain HTTP — and resumption is in the standard rather than in your code.',
  },
  {
    from: 41.0,
    to: 47.5,
    text: 'A WebSocket starts as a request, upgrades, and then both sides send whenever they like.',
  },
  {
    from: 47.5,
    to: 54.0,
    text: 'You now own framing, heartbeats and reconnection, and some intermediaries will not forward it.',
  },
  {
    from: 54.0,
    to: 60.5,
    text: 'Then the cost. Ten thousand idle connections are ten thousand descriptors, buffers and entries.',
  },
  {
    from: 60.5,
    to: 67.0,
    text: 'Capacity stops being requests per second and becomes connections held. Measure them apart.',
  },
  {
    from: 67.0,
    to: 73.5,
    text: 'And they are pinned, so a deploy does not drain in seconds. It cuts every one of them.',
  },
  {
    from: 73.5,
    to: 80.0,
    text: 'Which means they all come back at once, faster than a cold start can absorb.',
  },
  {
    from: 80.0,
    to: 86.5,
    text: 'Spread the retries out. The randomness matters more than the backoff does.',
  },
  {
    from: 86.5,
    to: 93.0,
    text: 'Then plan the gap. A cursor position can be skipped. A chat message cannot.',
  },
  {
    from: 93.0,
    to: 99.5,
    text: 'Number every message, let the client say where it got to, and replay from there — up to a limit.',
  },
  {
    from: 99.5,
    to: 106.0,
    text: 'Choose last. How often does this change, who sends, and what if a client misses some?',
  },
];

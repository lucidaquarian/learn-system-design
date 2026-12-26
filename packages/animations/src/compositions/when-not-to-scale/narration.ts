import type { Cue } from '../../lib/narration';

/** Timed captions for the When Not to Scale video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.6,
    text: 'Splitting a system changes the physics of every call that crosses the line.',
  },
  {
    from: 8.6,
    to: 15.0,
    text: 'A function call becomes a network call. It can time out, or succeed too late.',
  },
  {
    from: 15.0,
    to: 21.0,
    text: 'A transaction becomes a saga. A stack trace becomes a distributed trace.',
  },
  {
    from: 21.0,
    to: 27.2,
    text: 'And the real bill is velocity: four repositories where there was one.',
  },
  {
    from: 27.2,
    to: 33.4,
    text: 'Before you pay that, find out how far one machine actually goes.',
  },
  {
    from: 33.4,
    to: 40.0,
    text: 'A hundred and ninety cores, two terabytes of memory, reads in microseconds.',
  },
  {
    from: 40.0,
    to: 45.0,
    text: 'Most products never come close to the ceiling.',
  },
  {
    from: 45.0,
    to: 51.2,
    text: 'Say the number out loud and a belief turns into an arithmetic problem.',
  },
  {
    from: 51.2,
    to: 57.6,
    text: 'And most systems that need to scale are not short of throughput at all.',
  },
  {
    from: 57.6,
    to: 64.2,
    text: 'It is one query without an index, or a connection pool sized at ten.',
  },
  {
    from: 64.2,
    to: 71.0,
    text: 'Sometimes the constraint is not the system. It is six engineers and four services.',
  },
  {
    from: 71.0,
    to: 77.4,
    text: 'So say no with the number, the tripwire, the plan, and what you will do instead.',
  },
  {
    from: 77.4,
    to: 83.4,
    text: 'A no that frees three weeks for the slow checkout query is a trade.',
  },
  {
    from: 83.4,
    to: 88.0,
    text: 'And a trade is much easier to accept than a refusal.',
  },
  {
    from: 88.0,
    to: 93.6,
    text: 'Scale once, on evidence, at the point the evidence arrives.',
  },
];

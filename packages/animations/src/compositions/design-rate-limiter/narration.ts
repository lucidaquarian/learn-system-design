import type { Cue } from '../../lib/narration';

/** Timed captions for the Design a Distributed Rate Limiter video. Seconds, in
 *  order, non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8,
    text: 'A rate limiter is three decisions: what you count, where the count lives, and what happens when you cannot reach it.',
  },
  {
    from: 8,
    to: 14,
    text: 'Two million requests a second, three limits each, is six million counter operations a second.',
  },
  {
    from: 14,
    to: 20,
    text: 'The state is small. Two million active keys cost about six hundred megabytes.',
  },
  {
    from: 20,
    to: 26.5,
    text: 'Memory was never the problem. The operation rate is, and so is the millisecond you are allowed.',
  },
  { from: 26.5, to: 33, text: 'A centralised counter sees every request, so it is exact.' },
  {
    from: 33,
    to: 39.5,
    text: 'It costs a network round trip on every request, and a dependency that must outlive the service.',
  },
  {
    from: 39.5,
    to: 46,
    text: 'Local counters cost a memory access and no dependency at all.',
  },
  {
    from: 46,
    to: 53,
    text: 'They pay in overshoot: between two syncs, every instance admits traffic the others have not seen.',
  },
  {
    from: 53,
    to: 60,
    text: 'Dividing the limit by the instance count needs no coordination, and is wrong whenever traffic is uneven.',
  },
  {
    from: 60,
    to: 67,
    text: 'So choose by what the limit is for. Protective limits tolerate overshoot. A billing quota does not.',
  },
  { from: 67, to: 73.5, text: 'Then the store becomes unreachable, and the limiter has to decide.' },
  {
    from: 73.5,
    to: 80,
    text: 'Fail open and the thing you were protecting is unprotected, at the worst possible moment.',
  },
  {
    from: 80,
    to: 87,
    text: 'Fail closed and the limiter\u2019s outage is an outage of everything behind it.',
  },
  {
    from: 87,
    to: 94,
    text: 'Protective limits fail open to a local fallback. Security and billing limits fail closed.',
  },
  {
    from: 94,
    to: 100.5,
    text: 'Write that choice next to each limit, where a reviewer will read it.',
  },
];

import type { Cue } from '../../lib/narration';

/** Timed captions for the How the Design Round Changes at Staff Level video.
 *  Seconds, in order, non-overlapping. The scene timings in index.tsx are keyed
 *  to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'The method does not change. Six phases, in the same order as any other design round.',
  },
  {
    from: 8.0,
    to: 14.0,
    text: 'What changes is where the time goes, and two of the six move a long way.',
  },
  {
    from: 14.0,
    to: 20.4,
    text: 'Requirements grows, because the ambiguity is the exercise rather than the preamble.',
  },
  {
    from: 20.4,
    to: 28.4,
    text: 'And two minutes on evolution becomes fifteen per cent of the round: migration, ownership, the pager.',
  },
  {
    from: 28.4,
    to: 34.4,
    text: 'Then any box you drew can be opened. Say this one is labelled delivery worker.',
  },
  {
    from: 34.4,
    to: 40.0,
    text: 'Level one: it reads a queue and calls the provider, and failures go to a dead letter queue.',
  },
  {
    from: 40.0,
    to: 45.6,
    text: 'Level two: the token bucket is keyed per tenant, or one noisy sender eats the shared quota.',
  },
  {
    from: 45.6,
    to: 52.4,
    text: 'Level three: a 429 means throttled or out of budget, and those two want opposite answers.',
  },
  {
    from: 52.4,
    to: 57.6,
    text: 'Retries with exponential backoff is the same sentence at all three. It settles nothing.',
  },
  {
    from: 57.6,
    to: 63.2,
    text: 'Driving the round means you have said what the next twenty minutes are for.',
  },
  {
    from: 63.2,
    to: 69.2,
    text: 'Declare the agenda. Price the detour. Close each phase with its own exit condition.',
  },
  {
    from: 69.2,
    to: 75.2,
    text: 'The failure is answering every question well and never deciding a single one of them.',
  },
  {
    from: 75.2,
    to: 81.2,
    text: 'Then say, unprompted, who carries the pager and what happens to the six that exist.',
  },
  {
    from: 81.2,
    to: 87.2,
    text: 'And then teams migrate to it is the whole problem in four words.',
  },
  {
    from: 87.2,
    to: 93.2,
    text: 'A platform that ends up as a seventh sender is worse than the six you started with.',
  },
  {
    from: 93.2,
    to: 99.6,
    text: 'So: what did I decide, what did it cost, and who has to live with it?',
  },
];

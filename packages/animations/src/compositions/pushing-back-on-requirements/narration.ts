import type { Cue } from '../../lib/narration';

/** Timed captions for the Pushing Back on Requirements video. Seconds, in
 *  order, non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.4,
    text: 'A requirement arrives as a given, and three different things hide behind that word.',
  },
  {
    from: 8.4,
    to: 14.4,
    text: 'Four nines is expensive and perfectly coherent. It has a price somebody may not know.',
  },
  {
    from: 14.4,
    to: 20.4,
    text: 'Strict global ordering with hundred-millisecond writes in three regions is not expensive.',
  },
  {
    from: 20.4,
    to: 24.4,
    text: 'And a dashboard one analyst reads at nine does not need to be real time.',
  },
  {
    from: 24.4,
    to: 30.4,
    text: 'So price it before you argue with it. Four nines is fifty-two minutes a year.',
  },
  {
    from: 30.4,
    to: 36.4,
    text: 'Three nines is eight point eight hours. That is a different system, not a rounding.',
  },
  {
    from: 36.4,
    to: 44.4,
    text: 'Two regions, everything duplicated, a tested failover — and a tax on every future change.',
  },
  {
    from: 44.4,
    to: 50.4,
    text: 'The second kind has nothing to price. A quorum across regions pays a round trip per write.',
  },
  {
    from: 50.4,
    to: 56.4,
    text: 'Tens of milliseconds, before the client has said anything. The budget is already gone.',
  },
  {
    from: 56.4,
    to: 60.4,
    text: 'Order per account instead and both halves fit. So: which half do we keep?',
  },
  {
    from: 60.4,
    to: 66.4,
    text: 'A requirement is a solution somebody already chose. Ask what they chose it for.',
  },
  {
    from: 66.4,
    to: 72.4,
    text: 'What would you do differently if this number were five minutes newer? Usually nothing.',
  },
  {
    from: 72.4,
    to: 78.4,
    text: 'An hourly batch marked final at nine meets it. The marker was the answer, not the speed.',
  },
  {
    from: 78.4,
    to: 84.4,
    text: 'Sometimes you take it anyway: a regulator, a contract, a decision already paid for.',
  },
  {
    from: 84.4,
    to: 92.4,
    text: 'Then write three lines. What we chose, what it costs, and what would change the answer.',
  },
  {
    from: 92.4,
    to: 99.4,
    text: 'What does this cost, and what is the cheapest thing that meets the need behind it?',
  },
];

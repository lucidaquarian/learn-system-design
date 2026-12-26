import type { Cue } from '../../lib/narration';

/** Timed captions for the Consistency as a Business Decision video. Seconds, in
 *  order, non-overlapping. The scene timings in index.tsx are keyed to these, so
 *  changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'A consistency model is not a decision until it is a sentence about a user.',
  },
  {
    from: 8.0,
    to: 14.2,
    text: 'Linearizable means you never see a balance that is not the current balance.',
  },
  {
    from: 14.2,
    to: 21.0,
    text: 'Eventual means two people may see different counts for up to ten seconds.',
  },
  {
    from: 21.0,
    to: 27.4,
    text: 'Only the one with a number in it is a sentence a product manager can price.',
  },
  {
    from: 27.4,
    to: 33.6,
    text: 'Now sort your data by what being stale actually costs.',
  },
  {
    from: 33.6,
    to: 40.2,
    text: 'Counts, feeds and recommendations: nobody can tell, and nobody pays.',
  },
  {
    from: 40.2,
    to: 47.0,
    text: 'Balances, the last seat, a revoked permission: every one is money or trust.',
  },
  {
    from: 47.0,
    to: 53.6,
    text: 'The expensive cases are decisions that cannot be taken back.',
  },
  {
    from: 53.6,
    to: 60.0,
    text: 'So put a number on it. How wide, how often, how much each time.',
  },
  {
    from: 60.0,
    to: 67.0,
    text: 'Three hundred and fifty dollars a day, against ninety milliseconds on every request.',
  },
  {
    from: 67.0,
    to: 73.4,
    text: 'That is a question for the business, and they are the only ones who can answer it.',
  },
  {
    from: 73.4,
    to: 80.0,
    text: 'The answer is rarely one guarantee. It is three or four, one per kind of data.',
  },
  {
    from: 80.0,
    to: 87.0,
    text: 'Write down the tier, the budget, the cost of being wrong, and who agreed.',
  },
  {
    from: 87.0,
    to: 93.0,
    text: 'Otherwise you will have this argument again next quarter.',
  },
];

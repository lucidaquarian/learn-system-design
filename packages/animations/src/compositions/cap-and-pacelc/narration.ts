import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the CAP and PACELC video. Seconds, in order,
 * non-overlapping. The scene timings in index.tsx are keyed to these, so
 * changing a cue means checking the scene it belongs to.
 */
export const cues: Cue[] = [
  { from: 2.4, to: 8.0, text: 'Two regions, one value. At three in the morning the link is cut.' },
  {
    from: 8.0,
    to: 13.5,
    text: 'Nothing crashed. Both sides are serving. They just cannot reach each other.',
  },
  {
    from: 13.5,
    to: 19.5,
    text: 'A user in the east asks for a balance last written in the west. What do you return?',
  },
  {
    from: 19.5,
    to: 25.5,
    text: 'There are two answers: the old value, which is wrong, or an error, which is also wrong.',
  },
  {
    from: 25.5,
    to: 32.0,
    text: 'Partition tolerance is not a property you choose. A cut fibre is an event.',
  },
  {
    from: 32.0,
    to: 38.5,
    text: 'So the healthy system is both consistent and available. There is no choice to make yet.',
  },
  {
    from: 38.5,
    to: 45.0,
    text: 'Prefer latency instead and the local copy answers in two milliseconds, slightly behind.',
  },
  {
    from: 45.0,
    to: 51.5,
    text: 'No partition is involved in that. It is the trade you make on every single request.',
  },
  { from: 51.5, to: 58.0, text: 'Now cut the link. Consistency means the east side refuses.' },
  {
    from: 58.0,
    to: 64.5,
    text: 'The west still holds a majority, so it serves normally. That is CP in operation.',
  },
  {
    from: 64.5,
    to: 71.0,
    text: 'Choose availability and both sides answer from whatever they hold.',
  },
  {
    from: 71.0,
    to: 77.5,
    text: 'Nothing fails, and the two sides now disagree. Someone must reconcile them later.',
  },
  {
    from: 77.5,
    to: 84.0,
    text: 'PACELC names both questions: on partition, availability or consistency, else latency or consistency.',
  },
  {
    from: 84.0,
    to: 90.5,
    text: 'Most stores let you pick a corner per request, so the label is a default, not a property.',
  },
  {
    from: 90.5,
    to: 97.5,
    text: 'Which half keeps taking money, and what do the others see on their screen?',
  },
];

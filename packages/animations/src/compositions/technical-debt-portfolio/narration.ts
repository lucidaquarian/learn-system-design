import type { Cue } from '../../lib/narration';

/** Timed captions for the Managing Technical Debt as a Portfolio video.
 *  Seconds, in order, non-overlapping. The scene timings in index.tsx are
 *  keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.6,
    text: 'Debt is a position you hold, not a moral failing. It has a principal and interest.',
  },
  {
    from: 8.6,
    to: 15.0,
    text: 'The principal is what it costs to fix. The interest is what you pay working near it.',
  },
  {
    from: 15.0,
    to: 20.6,
    text: 'This one has the largest principal and costs half a day a quarter.',
  },
  {
    from: 20.6,
    to: 25.0,
    text: 'This one is small, and it taxes every change the company makes.',
  },
  {
    from: 25.0,
    to: 31.2,
    text: 'Where the debt came from tells you what to do about it.',
  },
  {
    from: 31.2,
    to: 37.4,
    text: 'Deliberate and prudent: we shipped, we knew, we owe. That one gets a plan.',
  },
  {
    from: 37.4,
    to: 43.0,
    text: 'Accidental and prudent is just learning, and it is the healthy kind.',
  },
  {
    from: 43.0,
    to: 47.0,
    text: 'Reckless is not a backlog item. It is a process problem.',
  },
  {
    from: 47.0,
    to: 53.2,
    text: 'Interest has to be a number, or it loses to anything that has one.',
  },
  {
    from: 53.2,
    to: 59.4,
    text: 'Incidents in the area, change failure rate, and how long a change takes.',
  },
  {
    from: 59.4,
    to: 65.0,
    text: 'Nine days a quarter is an argument. Messy code is not.',
  },
  {
    from: 65.0,
    to: 71.2,
    text: 'Then fund it where it will survive, which is inside the feature work.',
  },
  {
    from: 71.2,
    to: 77.4,
    text: 'The refactoring quarter is cut the first time the roadmap is under pressure.',
  },
  {
    from: 77.4,
    to: 83.0,
    text: 'A standing share of every cycle is not, and over a year it is far more.',
  },
  {
    from: 83.0,
    to: 87.4,
    text: 'Route the feature through the debt it would otherwise step around.',
  },
  {
    from: 87.4,
    to: 93.4,
    text: 'Put the interest next to the principal, and let the people who fund it choose.',
  },
];

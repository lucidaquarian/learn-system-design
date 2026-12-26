import type { Cue } from '../../lib/narration';

/** Timed captions for the Split One System Across Three Teams video. Seconds,
 *  in order, non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'One system, forty engineers, three teams as of last month, and no budget for a rewrite.',
  },
  {
    from: 8.0,
    to: 14.0,
    text: 'That is a request for ownership, not for an architecture, and the cheap answer is rarely offered.',
  },
  {
    from: 14.0,
    to: 20.0,
    text: 'Coupling in the code is visible and annoying. Coupling in the schedule is invisible and slower.',
  },
  {
    from: 20.0,
    to: 26.4,
    text: 'So start with one row per table: who writes it, who reads it, what a write must hold.',
  },
  {
    from: 26.4,
    to: 32.0,
    text: 'A clean seam is a cut where nothing on the other side changes in the same transaction.',
  },
  {
    from: 32.0,
    to: 38.0,
    text: 'Where it is not clean, the table is mis-assigned, or it is two tables wearing one name.',
  },
  {
    from: 38.0,
    to: 44.0,
    text: 'Or it is genuinely shared, and then it gets one owner and an interface, not three writers.',
  },
  {
    from: 44.0,
    to: 50.4,
    text: 'Now lay the team boundary over the call graph. Every call leaving a column is an interface.',
  },
  {
    from: 50.4,
    to: 56.0,
    text: 'Availability belongs to nobody, and two other teams call it on the request path.',
  },
  {
    from: 56.0,
    to: 62.0,
    text: 'The rate card has two owners, so every change is a negotiation, so nothing changes.',
  },
  {
    from: 62.0,
    to: 68.0,
    text: 'Move the boundary and four crossings become three. Three is the answer, not a failure.',
  },
  {
    from: 68.0,
    to: 72.4,
    text: 'Those three are the interfaces worth designing on purpose.',
  },
  {
    from: 72.4,
    to: 78.0,
    text: 'Then the parts nobody wants: the pipeline, the auth layer, the twelve-year-old batch scheduler.',
  },
  {
    from: 78.0,
    to: 86.4,
    text: 'One team owns each, with capacity stated \u2014 and anything still unowned gets an interim owner and a date.',
  },
  {
    from: 86.4,
    to: 93.6,
    text: 'So: where does one transaction cross two owners, and when does the word interim go away?',
  },
];

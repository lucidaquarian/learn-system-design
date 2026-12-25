import type { Cue } from '../../lib/narration';

/** Timed captions for the From Incident to Redesign video. Seconds, in order,
 *  non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Forty-seven minutes down. The postmortem is accurate, blameless, and fourteen findings long.',
  },
  {
    from: 8.0,
    to: 14.0,
    text: 'One slow dependency held every thread in a shared pool, including the renders that never needed it.',
  },
  {
    from: 14.0,
    to: 20.0,
    text: 'The outage ended when the edge refused four requests in five. Nothing got faster.',
  },
  {
    from: 20.0,
    to: 25.4,
    text: 'That list of fourteen agreed findings produces two quick fixes and twelve stale tickets.',
  },
  {
    from: 25.4,
    to: 31.0,
    text: 'So sort them. Structural findings describe the next incident without naming this one\u2019s trigger.',
  },
  {
    from: 31.0,
    to: 37.0,
    text: 'Operational findings mean the system worked as designed and we were slow to see it.',
  },
  {
    from: 37.0,
    to: 43.0,
    text: 'And some findings only embarrassed us. Real, cheap, fixed first, and causal of nothing.',
  },
  {
    from: 43.0,
    to: 49.4,
    text: 'The test: would it have prevented this, shortened it, or will it cause a different one?',
  },
  {
    from: 49.4,
    to: 55.0,
    text: 'Then rank the structural bin by how likely the trigger is, what it costs, and what the fix costs.',
  },
  {
    from: 55.0,
    to: 61.0,
    text: 'A bulkhead and a shorter timeout is two days and removes the class. Do it this week.',
  },
  {
    from: 61.0,
    to: 67.0,
    text: 'Asynchronous recommendations is six weeks and a better design. Schedule it, and say the first was containment.',
  },
  {
    from: 67.0,
    to: 71.4,
    text: 'Replacing the server model is a quarter, and this incident does not justify it.',
  },
  {
    from: 71.4,
    to: 77.0,
    text: 'In the roadmap meeting, do not argue safety against features. Convert to the room\u2019s own units.',
  },
  {
    from: 77.0,
    to: 85.4,
    text: 'Name the class, attach the work to the features that worsen it, and be willing to lose the argument.',
  },
  {
    from: 85.4,
    to: 92.6,
    text: 'Then name a person, not a team, against every lever the redesign creates.',
  },
];

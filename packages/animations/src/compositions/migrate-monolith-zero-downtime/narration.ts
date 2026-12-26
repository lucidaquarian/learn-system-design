import type { Cue } from '../../lib/narration';

/** Timed captions for the Migrate a Monolith to Services With Zero Downtime
 *  video. Seconds, in order, non-overlapping. The scene timings in index.tsx
 *  are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Nine years old, four thousand firms booking loads, and no hour of the week without traffic.',
  },
  {
    from: 8.0,
    to: 14.0,
    text: 'Zero downtime is not a careful deploy. It means stopping is never one of the answers.',
  },
  {
    from: 14.0,
    to: 20.0,
    text: 'So every step has to be reversible while live, which rules out the long lock and the big copy.',
  },
  {
    from: 20.0,
    to: 26.4,
    text: 'And six engineers, permanently, means one extraction at a time: six slices, not eight.',
  },
  {
    from: 26.4,
    to: 32.0,
    text: 'Four candidates to go first, and only one of them answers a question.',
  },
  {
    from: 32.0,
    to: 38.0,
    text: 'Notifications ships in three weeks and proves something nobody doubted.',
  },
  {
    from: 38.0,
    to: 44.0,
    text: 'Pricing reads eleven tables that four other capabilities write. Too much to move at once.',
  },
  {
    from: 44.0,
    to: 48.4,
    text: 'Carrier onboarding makes the monolith a reader of a table it used to own.',
  },
  {
    from: 48.4,
    to: 54.0,
    text: 'The handlers move in a week. The table takes a quarter.',
  },
  {
    from: 54.0,
    to: 60.0,
    text: 'Dual write, backfill, verify, then move reads one percent at a time.',
  },
  {
    from: 60.0,
    to: 66.0,
    text: 'Every one of those steps goes back by changing a number.',
  },
  {
    from: 66.0,
    to: 72.4,
    text: 'Stopping the dual write does not. That is the point of no return, and it looks like cleanup.',
  },
  {
    from: 72.4,
    to: 78.0,
    text: 'Meanwhile every new service has an owner, and the monolith quietly has none.',
  },
  {
    from: 78.0,
    to: 86.4,
    text: 'Give it a named owner for the whole migration, and hand a service over the day its data moves.',
  },
  {
    from: 86.4,
    to: 93.6,
    text: 'So the first question is not which capability goes first. It is which step cannot be undone.',
  },
];

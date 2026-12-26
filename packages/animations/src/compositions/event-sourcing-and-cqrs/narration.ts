import type { Cue } from '../../lib/narration';

/** Timed captions for the Event Sourcing and CQRS video. Seconds, in order,
 *  non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.4,
    text: 'A conventional system stores the current state, and overwrites it.',
  },
  {
    from: 8.4,
    to: 14.4,
    text: 'The order says shipped. That it was paid twenty minutes ago is simply gone.',
  },
  {
    from: 14.4,
    to: 20.4,
    text: 'Event sourcing stores the decisions, and derives the state by replaying them.',
  },
  {
    from: 20.4,
    to: 26.4,
    text: 'Reading an entity means folding its events into a state object.',
  },
  {
    from: 26.4,
    to: 33.4,
    text: 'Twelve events is nothing. Four hundred thousand, after six years, is a problem.',
  },
  {
    from: 33.4,
    to: 42.4,
    text: 'So keep a snapshot at a known version and replay only what came after it.',
  },
  {
    from: 42.4,
    to: 48.4,
    text: 'Folding on read works for one entity. It does not answer a query across thousands.',
  },
  {
    from: 48.4,
    to: 55.4,
    text: 'So projections consume the stream and write a shape convenient for one query.',
  },
  {
    from: 55.4,
    to: 60.4,
    text: 'Each read model holds nothing the events do not, so it can be rebuilt from scratch.',
  },
  {
    from: 60.4,
    to: 66.4,
    text: 'What it does hold is lag — so serve the person who just acted from the write side.',
  },
  {
    from: 66.4,
    to: 72.4,
    text: 'And separating read from write is a different idea, with a different name.',
  },
  {
    from: 72.4,
    to: 78.4,
    text: 'Event sourcing nearly forces it. It does not work the other way round.',
  },
  {
    from: 78.4,
    to: 82.4,
    text: 'Two SQL views are already this. No log required.',
  },
  {
    from: 82.4,
    to: 89.4,
    text: 'Take the trade where history is the product: ledgers, claims, anything regulated.',
  },
  {
    from: 89.4,
    to: 96.4,
    text: 'Not for ordinary records with an audit requirement. A changelog table costs a week.',
  },
  {
    from: 96.4,
    to: 102.8,
    text: 'Most systems want it for one aggregate, and plain rows for the rest.',
  },
];

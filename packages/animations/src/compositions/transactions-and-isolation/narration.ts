import type { Cue } from '../../lib/narration';

/** Timed captions for the Transactions and Isolation Levels video. Seconds,
 *  in order, non-overlapping. Scene boundaries in index.tsx follow these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Two doctors are on call. Both feel unwell. Both click "go off call" at the same instant.',
  },
  {
    from: 8.0,
    to: 14.0,
    text: 'Each transaction counts two on call, concludes that one may safely leave, and writes.',
  },
  {
    from: 14.0,
    to: 20.5,
    text: 'Both commit. Nobody is on call. Neither transaction did anything wrong.',
  },
  {
    from: 20.5,
    to: 27.0,
    text: 'ACID is four separate promises, and only one of them is about concurrency.',
  },
  {
    from: 27.0,
    to: 33.5,
    text: 'Atomicity is about aborts: all of the writes take effect, or none do.',
  },
  {
    from: 33.5,
    to: 40.0,
    text: 'Durability is about crashes. Consistency is your invariants, not the database\u2019s.',
  },
  {
    from: 40.0,
    to: 46.5,
    text: 'Isolation is the one that governs what concurrent transactions see of each other.',
  },
  {
    from: 46.5,
    to: 53.0,
    text: 'It is not a measure of care. It is a list of interleavings the database forbids.',
  },
  {
    from: 53.0,
    to: 59.5,
    text: 'Five are worth knowing: dirty read, non-repeatable read, phantom read.',
  },
  {
    from: 59.5,
    to: 66.0,
    text: 'Then lost update \u2014 two increments in, one out \u2014 and write skew, which is the rota.',
  },
  {
    from: 66.0,
    to: 72.5,
    text: 'Read committed, the default almost everywhere, forbids exactly one of the five.',
  },
  {
    from: 72.5,
    to: 79.0,
    text: 'Each step up is bought with contention: more waiting, or more aborts.',
  },
  {
    from: 79.0,
    to: 85.5,
    text: 'So lost updates and write skew are live in nearly every production database.',
  },
  {
    from: 85.5,
    to: 92.0,
    text: 'They are handled in application code, whether or not anyone decided that.',
  },
  {
    from: 92.0,
    to: 98.0,
    text: 'Ask which invariant you rely on, and which anomaly could break it where you run.',
  },
];

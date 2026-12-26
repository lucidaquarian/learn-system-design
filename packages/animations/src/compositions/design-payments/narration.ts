import type { Cue } from '../../lib/narration';

/** Timed captions for the Design a Payment System video. Seconds, in order,
 *  non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.5,
    text: 'Every other design in this module is shaped by a large number. This one is not.',
  },
  {
    from: 8.5,
    to: 15,
    text: 'Six hundred payments a second is nothing. The stakes are the whole problem.',
  },
  {
    from: 15,
    to: 21.5,
    text: 'So nothing here is traded for throughput. The budget is incorrect payments per million.',
  },
  {
    from: 21.5,
    to: 28,
    text: 'And correctness beats availability: declining costs one order, double-charging costs trust.',
  },
  {
    from: 28,
    to: 34.5,
    text: 'Money is immutable entries that sum to zero, not a balance column.',
  },
  {
    from: 34.5,
    to: 41,
    text: 'A refund is new entries. Nothing is ever updated, and nothing is ever deleted.',
  },
  {
    from: 41,
    to: 48,
    text: 'The balance is derived. A stored one can be wrong independently of its own history.',
  },
  {
    from: 48,
    to: 55,
    text: 'One idempotency key, made when the user presses pay, carried across both unreliable hops.',
  },
  {
    from: 55,
    to: 62,
    text: 'Store it before you act, and derive the provider\u2019s key from it, never a fresh one.',
  },
  {
    from: 62,
    to: 69,
    text: 'Because a timeout is not a failure. The charge may well have succeeded.',
  },
  {
    from: 69,
    to: 76,
    text: 'Authorise, capture, fulfil - a saga, since no third party joins your transaction.',
  },
  {
    from: 76,
    to: 83,
    text: 'Each step has a compensation, and the irreversible step is taken last.',
  },
  {
    from: 83,
    to: 90,
    text: 'Then reconciliation tells you the truth: their file against your ledger, every day.',
  },
  {
    from: 90,
    to: 97.5,
    text: 'Three kinds of mismatch, three different meanings - and never fixed by editing a record.',
  },
  {
    from: 97.5,
    to: 104.5,
    text: 'So ask what happens when an outcome is unknown, and how the truth arrives later.',
  },
];

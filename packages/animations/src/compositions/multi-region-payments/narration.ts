import type { Cue } from '../../lib/narration';

/** Timed captions for the Take Payments Multi-Region video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'One region becomes three, and two of them require payment data to stay in the country.',
  },
  {
    from: 8.0,
    to: 14.0,
    text: 'Sort every field by what breaks if two regions disagree about it for thirty seconds.',
  },
  {
    from: 14.0,
    to: 20.0,
    text: 'Instruments stay in-country behind a vault, and everything else refers to them by a token.',
  },
  {
    from: 20.0,
    to: 26.4,
    text: 'Balances and idempotency keys get exactly one writer. Most of the rest may lag.',
  },
  {
    from: 26.4,
    to: 32.0,
    text: 'Active-active means two regions each accept a withdrawal of eighty from a balance of a hundred.',
  },
  {
    from: 32.0,
    to: 38.0,
    text: 'Each check was correct against what that region could see. The account is now at minus sixty.',
  },
  {
    from: 38.0,
    to: 44.0,
    text: 'Last write wins discards a real payment, and a merge counter cannot check that a balance allows it.',
  },
  {
    from: 44.0,
    to: 50.4,
    text: 'So every account has a home region, and a payment presented anywhere else is forwarded to it.',
  },
  {
    from: 50.4,
    to: 56.0,
    text: 'Failover moves that home, and two things decide whether moving it is safe.',
  },
  {
    from: 56.0,
    to: 62.0,
    text: 'Ledger, idempotency keys, outbox and saga state move together, or a retry pays twice.',
  },
  {
    from: 62.0,
    to: 68.0,
    text: 'And the home is a lease from a consensus group, with a token that rises on every handover.',
  },
  {
    from: 68.0,
    to: 72.4,
    text: 'Writes carrying the old token are refused, so the old home can be wrong and still harmless.',
  },
  {
    from: 72.4,
    to: 78.0,
    text: 'Regional surfaces get regional owners, paged in their own daylight.',
  },
  {
    from: 78.0,
    to: 86.4,
    text: 'The ledger cannot be split that way: one team, one set of invariants, one authority to fail over.',
  },
  {
    from: 86.4,
    to: 93.6,
    text: 'So: what has exactly one writer, and who is allowed to say that it has moved?',
  },
];

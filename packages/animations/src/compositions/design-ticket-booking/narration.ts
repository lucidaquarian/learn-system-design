import type { Cue } from '../../lib/narration';

/** Timed captions for the Design a Ticket Booking System video. Seconds, in
 *  order, non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.0, text: 'Seat 14F is free, and two people click it in the same millisecond.' },
  {
    from: 8.0,
    to: 14.0,
    text: 'Both reads return available, so both writes run, and one ticket becomes the other.',
  },
  {
    from: 14.0,
    to: 20.0,
    text: 'Nobody gets an error. The gap between the read and the write is the whole problem.',
  },
  { from: 20.0, to: 26.0, text: 'So fold the read into the write. One statement, and no gap to exploit.' },
  {
    from: 26.0,
    to: 31.0,
    text: 'One row updated means you have the seat. Zero rows means somebody else does.',
  },
  { from: 31.0, to: 36.0, text: 'A lock is correct too, and it makes losers wait instead of be told.' },
  { from: 36.0, to: 42.0, text: 'A purchase takes minutes, so the hold is data: an owner and an expiry.' },
  { from: 42.0, to: 46.0, text: 'Make expiry a predicate every read applies, not a job you hope runs.' },
  {
    from: 46.0,
    to: 50.0,
    text: 'And confirm conditionally too, or a late payment sells somebody else a seat.',
  },
  {
    from: 50.0,
    to: 56.0,
    text: 'Meanwhile a hundred thousand people are refreshing a map of sixty thousand seats.',
  },
  { from: 56.0, to: 62.0, text: 'Serve it stale from the edge. The write is the only authority.' },
  { from: 62.0, to: 68.0, text: 'At on-sale, ninety-nine per cent of arriving requests cannot succeed.' },
  {
    from: 68.0,
    to: 73.0,
    text: 'A thousand seats and a ten-minute hold absorb about sixteen hundred serious attempts.',
  },
  {
    from: 73.0,
    to: 78.0,
    text: 'So admit a bounded number, and hold the rest outside with a place in a real queue.',
  },
  {
    from: 78.0,
    to: 84.0,
    text: 'A booking spans your database and a payment provider, so there is no transaction.',
  },
  { from: 84.0, to: 90.0, text: 'A decline is an answer: release the seat. A timeout is not an answer.' },
  {
    from: 90.0,
    to: 96.0,
    text: 'Keep the hold, reconcile with the idempotency key, and never release on uncertainty.',
  },
  {
    from: 96.0,
    to: 103.0,
    text: 'Ask where the check-then-act gap is, and what a payment timeout does to inventory.',
  },
];

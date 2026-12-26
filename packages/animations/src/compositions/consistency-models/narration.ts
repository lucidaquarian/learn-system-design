import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the consistency models video. Seconds, in order,
 * non-overlapping. The scene timings in index.tsx are keyed to these.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.5,
    text: 'Every step up the ladder removes an anomaly and charges you twice.',
  },
  {
    from: 8.5,
    to: 15.0,
    text: 'Alice and Bob both read ten. Alice writes eleven. What may Bob see?',
  },
  {
    from: 15.0,
    to: 21.5,
    text: 'Linearizable: once Alice\u2019s write returns, every later read is eleven.',
  },
  {
    from: 21.5,
    to: 28.0,
    text: 'That costs a round trip to a quorum, and a refusal on the minority side.',
  },
  {
    from: 28.0,
    to: 34.0,
    text: 'Sequential keeps one agreed order and drops the clock.',
  },
  {
    from: 34.0,
    to: 40.0,
    text: 'So Bob may read ten for a while, as long as no one sees a contradictory order.',
  },
  { from: 40.0, to: 46.5, text: 'Causal keeps only the orderings that could have been caused.' },
  {
    from: 46.5,
    to: 53.0,
    text: 'Concurrent writes may land in different orders on different replicas. Allowed.',
  },
  {
    from: 53.0,
    to: 60.0,
    text: 'And it is the strongest model that stays available right through a partition.',
  },
  {
    from: 60.0,
    to: 68.0,
    text: 'Eventual promises only that if writes stop, replicas converge. Nothing about when.',
  },
  {
    from: 68.0,
    to: 74.5,
    text: 'But most anomalies a user notices are about that one user, not about everyone.',
  },
  {
    from: 74.5,
    to: 81.0,
    text: 'Read your writes: the edit you just made does not vanish when the page reloads.',
  },
  {
    from: 81.0,
    to: 87.0,
    text: 'Monotonic reads: a comment you have already seen does not disappear again.',
  },
  {
    from: 87.0,
    to: 93.0,
    text: 'Four session guarantees, cheap, on a store that is otherwise eventually consistent.',
  },
  {
    from: 93.0,
    to: 99.5,
    text: 'Then ask: one user, or several? If two users must agree, no session guarantee helps.',
  },
  {
    from: 99.5,
    to: 106.0,
    text: 'And ask what a partition does. Refuse, or answer and reconcile - both are defensible.',
  },
  {
    from: 106.0,
    to: 112.0,
    text: 'Write the sentence per feature. If you cannot, the decision was inherited.',
  },
];

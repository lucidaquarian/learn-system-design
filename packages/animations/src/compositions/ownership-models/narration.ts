import type { Cue } from '../../lib/narration';

/** Timed captions for the Ownership, On-Call, and Escalation video. Seconds, in
 *  order, non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.4,
    text: 'Whoever set the retry policy to three attempts with no backoff is the one woken at two.',
  },
  {
    from: 8.4,
    to: 14.4,
    text: 'That is the whole argument for running what you build: the feedback lands where the decision was made.',
  },
  {
    from: 14.4,
    to: 20.4,
    text: 'It also charges every team a round-the-clock rotation, which puts a floor under team size.',
  },
  {
    from: 20.4,
    to: 26.4,
    text: 'One central rotation is cheaper, and the person woken cannot fix the cause.',
  },
  {
    from: 26.4,
    to: 32.4,
    text: 'So most organisations sit between: teams own the day, a triage rotation holds the night.',
  },
  {
    from: 32.4,
    to: 38.4,
    text: 'That works only if escalation needs no justification, and goes to a team, never to a person.',
  },
  {
    from: 38.4,
    to: 44.4,
    text: 'When a rotation hurts, the instinct is to add people. Usually the problem is what it receives.',
  },
  {
    from: 44.4,
    to: 50.4,
    text: 'Twelve people and forty pages a month is worse than six people and two that were actionable.',
  },
  {
    from: 50.4,
    to: 56.4,
    text: 'An alert should mean the error budget is being spent fast enough to matter. Delete the rest.',
  },
  {
    from: 56.4,
    to: 62.4,
    text: 'Ownership is a data structure, not a policy: one team, one rotation, checked in beside the code.',
  },
  {
    from: 62.4,
    to: 68.4,
    text: 'An alert whose owner does not resolve to a real rotation should not deploy at all.',
  },
  {
    from: 68.4,
    to: 74.4,
    text: 'A handover is not a meeting. It is a runbook, a rollback the new team performed, and an overlap.',
  },
  {
    from: 74.4,
    to: 80.4,
    text: 'The test is whether they resolve the next incident without calling you.',
  },
  {
    from: 80.4,
    to: 86.4,
    text: 'And the things nobody wants: give them to the largest consumer, with capacity reserved \u2014 or retire them.',
  },
  {
    from: 86.4,
    to: 93.6,
    text: 'So take the last ten pages. Who answered, could they act, and did anything change?',
  },
];

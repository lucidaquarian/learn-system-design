import type { Cue } from '../../lib/narration';

/** Timed captions for the Evaluation and Guardrails as System Design video.
 *  Seconds, in order, non-overlapping. The scene timings in index.tsx are keyed
 *  to these, so changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.5, text: 'You have a dependency that answers differently every time.' },
  { from: 8.5, to: 15.0, text: 'And different is often just as correct, so equality assertions are out.' },
  { from: 15.0, to: 22.0, text: 'The regression suite becomes inputs, criteria, and a grader.' },
  { from: 22.0, to: 28.5, text: 'Use the cheapest grader that can see the failure.' },
  { from: 28.5, to: 35.0, text: 'A schema check is free. A judge is a component you have to validate.' },
  { from: 35.0, to: 41.5, text: 'The set is the asset: one entry for every real failure you find.' },
  { from: 41.5, to: 48.0, text: 'But it is a snapshot. Production holds the failures you have not met.' },
  { from: 48.0, to: 54.0, text: 'Task completion first. Escalation rate second.' },
  { from: 54.0, to: 60.0, text: 'Thumbs are a biased sample. They find candidates. They are not a metric.' },
  { from: 60.0, to: 66.5, text: 'Guardrails are two components, in two places, doing two jobs.' },
  {
    from: 66.5,
    to: 73.0,
    text: 'On the way in: scope, secrets, and instructions hidden inside documents.',
  },
  { from: 73.0, to: 79.5, text: 'On the way out: structure, support for each claim, and policy.' },
  { from: 79.5, to: 86.0, text: 'The output check collides with streaming. Choose which way deliberately.' },
  {
    from: 86.0,
    to: 92.0,
    text: 'Citation moves the check to the reader, and that is the one that scales.',
  },
  { from: 92.0, to: 98.5, text: 'Decide now what it does when it does not know.' },
];

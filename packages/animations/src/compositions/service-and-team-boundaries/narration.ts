import type { Cue } from '../../lib/narration';

/** Timed captions for the Aligning Service and Team Boundaries video. Seconds,
 *  in order, non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'A boundary on a diagram is not a boundary. In practice it is two artefacts.',
  },
  {
    from: 8.0,
    to: 13.6,
    text: 'A contract: the interface, its versions, which errors are retryable, what a caller may assume.',
  },
  {
    from: 13.6,
    to: 19.6,
    text: 'And a rotation: people who are paged when it breaks and can decide what happens next.',
  },
  {
    from: 19.6,
    to: 25.6,
    text: 'Missing the contract, callers depend on your implementation. Missing the rotation, it moves work, not ownership.',
  },
  {
    from: 25.6,
    to: 31.6,
    text: 'What limits a team is not machines. It is how much five to nine people can hold in their heads.',
  },
  {
    from: 31.6,
    to: 37.2,
    text: 'The domain\u2019s own difficulty you cannot remove. The accidental overhead a platform should absorb.',
  },
  {
    from: 37.2,
    to: 43.2,
    text: 'A team at its limit absorbs a new service by dropping the quietest one it already has.',
  },
  {
    from: 43.2,
    to: 49.2,
    text: 'Two ownership defects look like mirror images and fail the same way.',
  },
  {
    from: 49.2,
    to: 55.2,
    text: 'The orphan: alerts reach a rotation that did not write it, so they are closed unread.',
  },
  {
    from: 55.2,
    to: 61.6,
    text: 'The shared service: every change is a three-way conversation, so nobody ever refactors it.',
  },
  {
    from: 61.6,
    to: 67.2,
    text: 'Both end with an alert nobody is obliged to investigate. Both need one name against the service.',
  },
  {
    from: 67.2,
    to: 73.2,
    text: 'Split when one service has two reasons to change on two rhythms, and the data allows it.',
  },
  {
    from: 73.2,
    to: 79.2,
    text: 'Merge when every change touches both and the interface between them has no other callers.',
  },
  {
    from: 79.2,
    to: 85.6,
    text: 'And make an interface as strict as the distance between the teams, not as the system\u2019s importance.',
  },
  {
    from: 85.6,
    to: 92.4,
    text: 'So ask who owns each side, when they last spoke, and whether the interface assumes more contact than that.',
  },
];

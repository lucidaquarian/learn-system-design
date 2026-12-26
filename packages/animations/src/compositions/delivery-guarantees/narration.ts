import type { Cue } from '../../lib/narration';

/** Timed captions for the At-Most, At-Least, Exactly-Once video. Seconds, in
 *  order, non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.6,
    text: 'A sender puts a message on the network and waits for an acknowledgement.',
  },
  { from: 7.6, to: 12.4, text: 'Nothing comes back. Two things could have happened.' },
  {
    from: 12.4,
    to: 16.4,
    text: 'The message was lost — or it arrived, and the acknowledgement was lost.',
  },
  {
    from: 16.4,
    to: 22.0,
    text: 'The sender cannot tell which. So it must decide in advance whether to retry.',
  },
  { from: 22.0, to: 28.0, text: 'Retry, and nothing is ever lost. This is at-least-once.' },
  {
    from: 28.0,
    to: 34.4,
    text: 'But when it was the acknowledgement that went missing, the retry is a duplicate.',
  },
  {
    from: 34.4,
    to: 40.5,
    text: 'Do not retry, and nothing is ever duplicated. That is at-most-once, and losses are real.',
  },
  {
    from: 40.5,
    to: 47.0,
    text: 'Those two are the honest options. Exactly-once delivery is not a third one.',
  },
  {
    from: 47.0,
    to: 53.5,
    text: 'What you can have is exactly-once processing: the second copy changes nothing.',
  },
  {
    from: 53.5,
    to: 62.4,
    text: 'Which means the guarantee is bought at the receiver, not chosen at the broker.',
  },
  {
    from: 62.4,
    to: 68.5,
    text: 'So compare the two costs. What does a duplicate cost, and what does a loss cost?',
  },
  {
    from: 68.5,
    to: 76.4,
    text: 'A second payout is worse than a missing graph sample. That comparison picks the policy.',
  },
  { from: 76.4, to: 83.0, text: 'What is never acceptable is not knowing which one you have.' },
];

import type { Cue } from '../../lib/narration';

/** Timed captions for the Dead-Letter Queues and Poison Messages video.
 *  Seconds, in order, non-overlapping. Scene timings are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.6,
    text: 'One order arrives with a trailing space in its country field.',
  },
  {
    from: 7.6,
    to: 13.0,
    text: 'The consumer throws, does not acknowledge, and the broker redelivers.',
  },
  { from: 13.0, to: 18.5, text: 'It throws again. Nothing between attempts is different.' },
  {
    from: 18.5,
    to: 24.0,
    text: 'Four hours later the queue holds four hours of orders and none has been processed.',
  },
  {
    from: 24.0,
    to: 29.5,
    text: 'The dashboard is green. The consumer is busy — with the same message, nine hundred times.',
  },
  {
    from: 29.5,
    to: 36.4,
    text: 'So count the attempts, and after five, move it aside. The queue drains at once.',
  },
  {
    from: 36.4,
    to: 42.4,
    text: 'The message body alone is not enough to work out what went wrong.',
  },
  {
    from: 42.4,
    to: 48.4,
    text: 'Keep the exception, the attempt count, where it came from, and the consumer version.',
  },
  {
    from: 48.4,
    to: 54.4,
    text: 'Keep the original body byte for byte as well, so it can be replayed unchanged.',
  },
  {
    from: 54.4,
    to: 60.4,
    text: 'Fix the defect first, then redrive — slowly, into a consumer that is safe to repeat.',
  },
  {
    from: 60.4,
    to: 66.4,
    text: 'And watch the depth, because a dead-letter queue nobody reads is a silent outage.',
  },
  {
    from: 66.4,
    to: 70.4,
    text: 'The service looks healthy the whole time it is setting messages aside.',
  },
  { from: 70.4, to: 77.0, text: 'Every dead-letter queue needs an owner and an alarm.' },
];

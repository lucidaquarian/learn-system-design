import type { Cue } from '../../lib/narration';

/** Timed captions for the Webhooks and Outbound Integration video. Seconds, in
 *  order, non-overlapping. Total run time must land between 45 and 120 seconds.
 *
 *  Cues 4-6 are one scene: the retry ladder and the duplicate it produces are
 *  the same picture at three moments, so the ladder is never rebuilt. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.5,
    text: 'You ship webhooks. Now your service is a client of nine thousand servers you have never seen.',
  },
  {
    from: 8.5,
    to: 15.5,
    text: 'One is a laptop behind a tunnel. One answers in forty seconds. One returns two hundred and does nothing.',
  },
  {
    from: 15.5,
    to: 22.0,
    text: 'So delivery is a background job, isolated per endpoint, with a short timeout and a way to give up.',
  },
  {
    from: 22.0,
    to: 28.5,
    text: 'Receivers fail, so you retry with exponential backoff and jitter.',
  },
  {
    from: 28.5,
    to: 35.5,
    text: 'But a receiver can apply the event and then fail to tell you. From here that looks like nothing arrived.',
  },
  {
    from: 35.5,
    to: 42.5,
    text: 'So you retry, and it is applied twice. At-least-once is the only guarantee on offer.',
  },
  {
    from: 42.5,
    to: 49.0,
    text: 'What you owe the receiver is a stable event id, the same across every retry.',
  },
  {
    from: 49.0,
    to: 55.5,
    text: 'And a signature, so they can tell your request from anyone else’s.',
  },
  {
    from: 55.5,
    to: 62.0,
    text: 'Sign the raw bytes with the timestamp, and have them reject anything minutes old.',
  },
  {
    from: 62.0,
    to: 68.5,
    text: 'Order you cannot promise. Deliveries run concurrently, and retries reorder them.',
  },
  {
    from: 68.5,
    to: 75.5,
    text: 'Put a version number on each subject, and let the receiver drop anything older than it holds.',
  },
  {
    from: 75.5,
    to: 82.0,
    text: 'When the receiver cannot take inbound, hand out a change feed instead.',
  },
  {
    from: 82.0,
    to: 88.5,
    text: 'Mature APIs do both: the webhook is the hint, the feed is the record.',
  },
  {
    from: 88.5,
    to: 95.0,
    text: 'Ask what a receiver does with this event twice, out of order, a day late.',
  },
];

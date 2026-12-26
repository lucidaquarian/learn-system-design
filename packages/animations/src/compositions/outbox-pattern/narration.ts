import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the transactional outbox video. Seconds, in order,
 * non-overlapping. The scene timings in index.tsx are keyed to these.
 */
export const cues: Cue[] = [
  { from: 2.4, to: 8.0, text: 'Save the order, then publish the event. Two writes, two systems.' },
  {
    from: 8.0,
    to: 14.0,
    text: 'The process dies in between. The order exists and nobody is ever told.',
  },
  {
    from: 14.0,
    to: 20.0,
    text: 'Swap the lines and the failure swaps too: an event for an order that is not there.',
  },
  {
    from: 20.0,
    to: 26.0,
    text: 'No ordering fixes it. The database and the broker share no transaction.',
  },
  {
    from: 26.0,
    to: 32.0,
    text: 'So stop doing two writes. Do one, and make the publish follow from it.',
  },
  {
    from: 32.0,
    to: 38.5,
    text: 'Add a table. The order row and the message row commit together, or neither does.',
  },
  {
    from: 38.5,
    to: 45.0,
    text: 'A relay reads unpublished rows, sends each to the broker, and marks it done.',
  },
  {
    from: 45.0,
    to: 51.0,
    text: 'Publish first, then mark. A crash between them resends; the other order loses it.',
  },
  {
    from: 51.0,
    to: 57.5,
    text: 'Which makes this at-least-once. Every consumer has to be idempotent.',
  },
  {
    from: 57.5,
    to: 64.0,
    text: 'Carry the row id as the message id, and let each consumer remember what it has seen.',
  },
  {
    from: 64.0,
    to: 70.5,
    text: 'Three things to watch: ordering across relays, cleanup, and doubled write volume.',
  },
  {
    from: 70.5,
    to: 77.0,
    text: 'Change data capture does the same job from the database\u2019s own log.',
  },
  {
    from: 77.0,
    to: 83.5,
    text: 'No table, no relay, no extra writes - and your schema becomes a public contract.',
  },
  {
    from: 83.5,
    to: 90.0,
    text: 'You can have both: capture the log of the outbox table itself.',
  },
  {
    from: 90.0,
    to: 96.0,
    text: 'Ask whether the consumer needs the event you meant, or the row that changed.',
  },
];

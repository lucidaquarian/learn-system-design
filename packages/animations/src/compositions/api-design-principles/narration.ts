import type { Cue } from '../../lib/narration';

/** Timed captions for the Designing an API That Survives Its Callers video.
 *  Seconds, in order, non-overlapping. Total run time must land between 45 and
 *  120 seconds.
 *
 *  Cues 1-5 all belong to one scene: the charge, the lost response, the retry,
 *  and then the same story with a key. The diagram is never rebuilt under the
 *  viewer. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'A client charges a card. The ledger writes it. The response never arrives.',
  },
  {
    from: 8.0,
    to: 14.0,
    text: 'A timeout tells the caller nothing about whether the write happened.',
  },
  {
    from: 14.0,
    to: 20.0,
    text: 'So the client retries, and the customer is charged twice.',
  },
  {
    from: 20.0,
    to: 26.5,
    text: 'Now the client sends a key it generated, one key for one intent.',
  },
  {
    from: 26.5,
    to: 33.5,
    text: 'The server stores the key with the response, in the same transaction as the charge.',
  },
  {
    from: 33.5,
    to: 40.0,
    text: 'The retry carries the same key, so it does not execute. It replays the stored answer.',
  },
  {
    from: 40.0,
    to: 46.0,
    text: 'When it does fail, the status code says whose problem it is.',
  },
  {
    from: 46.0,
    to: 52.5,
    text: 'Four hundred means change something. Five hundred means this may work later.',
  },
  {
    from: 52.5,
    to: 59.0,
    text: 'And one error shape, forever: a stable code, a message for a human, a request id.',
  },
  {
    from: 59.0,
    to: 65.5,
    text: 'Client code branches on the code. Never on the message, which you will reword.',
  },
  {
    from: 65.5,
    to: 71.5,
    text: 'Then change. You can add a field, an endpoint, an optional parameter.',
  },
  {
    from: 71.5,
    to: 78.5,
    text: 'You cannot remove one, rename one, or tighten validation that used to pass.',
  },
  {
    from: 78.5,
    to: 85.0,
    text: 'Ask what a caller does with your error, and what happens if they send it twice.',
  },
];

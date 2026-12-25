import type { Cue } from '../../lib/narration';

/** Timed captions for the Modelling Infrastructure Cost video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these, so
 *  changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  { from: 2.4, to: 7.2, text: 'A cost model has three parts: a rate, a unit price, and one multiplication.' },
  {
    from: 7.2,
    to: 12.4,
    text: 'Requests a month, gigabytes stored, gigabytes moved. Each becomes a line.',
  },
  {
    from: 12.4,
    to: 19.4,
    text: 'Divide the total by the requests and you have a cost per request.',
  },
  { from: 19.4, to: 26.0, text: 'Here is the whole bill for two hundred million requests a month.' },
  {
    from: 26.0,
    to: 32.0,
    text: 'Compute is not the biggest line. Storage, after replication, is.',
  },
  { from: 32.0, to: 38.5, text: 'Make the responses thirteen times larger, and egress takes over.' },
  {
    from: 38.5,
    to: 45.0,
    text: 'Nothing about the architecture changed. The dominant line did.',
  },
  { from: 45.0, to: 51.5, text: 'Now take average utilisation down to fifteen percent.' },
  {
    from: 51.5,
    to: 57.4,
    text: 'The biggest line is capacity that served nothing, and the invoice calls it compute.',
  },
  {
    from: 57.4,
    to: 63.5,
    text: 'Every discount is the same bargain: a lower price for less flexibility.',
  },
  {
    from: 63.5,
    to: 72.4,
    text: 'Commit to the baseline you are sure of. Never commit to capacity already idle.',
  },
  {
    from: 72.4,
    to: 78.5,
    text: 'Engineering time is the other half of the ledger, and it recurs too.',
  },
  {
    from: 78.5,
    to: 85.4,
    text: 'A saving repeats every month. So does operating whatever produced it.',
  },
  {
    from: 85.4,
    to: 92.0,
    text: 'Put every assumption beside the answer, so somebody can tell you it is wrong.',
  },
];

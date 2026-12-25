import type { Cue } from '../../lib/narration';

/** Timed captions for the Idempotency Keys and Deduplication video. Seconds,
 *  in order, non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  { from: 2.4, to: 7.4, text: 'A customer taps Pay. The charge succeeds.' },
  { from: 7.4, to: 12.2, text: 'The response is lost, so the app times out and retries.' },
  { from: 12.2, to: 16.4, text: 'Two charges. Nobody wrote a bug.' },
  {
    from: 16.4,
    to: 22.4,
    text: 'An operation is idempotent when doing it twice leaves the same state as doing it once.',
  },
  {
    from: 22.4,
    to: 28.4,
    text: 'Set a status to shipped twice and the status is shipped. Assignment is safe.',
  },
  {
    from: 28.4,
    to: 34.4,
    text: 'Add fifty to a balance twice and the balance is wrong. Accumulation is not.',
  },
  {
    from: 34.4,
    to: 40.4,
    text: 'So for the operations that are not safe, the sender has to say this is the same one.',
  },
  {
    from: 40.4,
    to: 46.4,
    text: 'The client makes a key when the user taps Pay, and reuses it on every attempt.',
  },
  {
    from: 46.4,
    to: 52.4,
    text: 'The server records what that key did, in the same transaction as the work.',
  },
  {
    from: 52.4,
    to: 58.4,
    text: 'A second request with a known key returns the first outcome instead of charging again.',
  },
  {
    from: 58.4,
    to: 64.4,
    text: 'The record cannot be kept forever, so there is a window.',
  },
  {
    from: 64.4,
    to: 72.4,
    text: 'A retry that arrives after the window closes is a new request, and charges again.',
  },
  {
    from: 72.4,
    to: 79.0,
    text: 'Make the window outlast the slowest retry you can possibly make.',
  },
];

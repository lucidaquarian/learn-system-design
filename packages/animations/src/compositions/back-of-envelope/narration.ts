import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the Back-of-Envelope Estimation video. Seconds, in order,
 * non-overlapping. The ledger scene fills one row per cue between 17.5s and
 * 46s, so moving a cue there means moving the row that waits on it.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.0,
    text: 'How big does this have to be? The answer takes about four minutes.',
  },
  { from: 7.0, to: 12.0, text: 'State the assumptions. Round hard. Compute. Check the magnitude.' },
  {
    from: 12.0,
    to: 17.5,
    text: 'Every assumption is a guess. Writing it down is what makes it arguable.',
  },
  { from: 17.5, to: 23.0, text: 'Ten million users. Two uploads each, twenty views each.' },
  {
    from: 23.0,
    to: 28.5,
    text: 'Twenty million writes a day, and a day is near enough a hundred thousand seconds.',
  },
  { from: 28.5, to: 34.0, text: 'So two hundred writes a second, and two thousand reads.' },
  {
    from: 34.0,
    to: 40.0,
    text: 'But traffic is not flat. You size for the peak, not the average.',
  },
  {
    from: 40.0,
    to: 46.0,
    text: 'Three times for an ordinary daily peak; far more when traffic arrives on an event.',
  },
  { from: 46.0, to: 52.0, text: 'Now move one assumption at a time and watch which answer moves.' },
  {
    from: 52.0,
    to: 58.5,
    text: 'A thousand times the bytes per record moves storage and leaves the request rate alone.',
  },
  {
    from: 58.5,
    to: 65.0,
    text: 'Double the peak multiple and the request rate moves while storage does not.',
  },
  {
    from: 65.0,
    to: 71.0,
    text: 'Ten times the users moves both, which is why that is the question to ask.',
  },
  {
    from: 71.0,
    to: 77.5,
    text: 'Last step: check the magnitude against something you already know.',
  },
  {
    from: 77.5,
    to: 84.0,
    text: 'Six hundred a second and six thousand a second are the same answer: one machine, or a few.',
  },
  {
    from: 84.0,
    to: 90.5,
    text: 'So ask what would have to be true for this to be wrong by a hundred.',
  },
];

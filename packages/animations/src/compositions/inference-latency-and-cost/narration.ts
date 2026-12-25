import type { Cue } from '../../lib/narration';

/** Timed captions for the When a Call Takes Seconds and Costs Money video.
 *  Seconds, in order, non-overlapping. The scene timings in index.tsx are keyed
 *  to these, so changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.5, text: 'Every latency rule in this course was written for milliseconds.' },
  { from: 8.5, to: 15.0, text: 'A cross-continent round trip is a hundred and fifty of them.' },
  {
    from: 15.0,
    to: 22.0,
    text: 'A generation call lands two rungs below the bottom of the ladder.',
  },
  { from: 22.0, to: 28.5, text: 'And it has two latencies, not one.' },
  { from: 28.5, to: 35.0, text: 'Time to first token is the one a person actually feels.' },
  {
    from: 35.0,
    to: 42.0,
    text: 'Starting in three hundred milliseconds beats finishing in two seconds.',
  },
  { from: 42.0, to: 48.5, text: 'So streaming becomes the default, and it breaks four things.' },
  {
    from: 48.5,
    to: 55.0,
    text: 'Timeouts pass on the first byte, and the status code has already gone.',
  },
  {
    from: 55.0,
    to: 62.0,
    text: 'Something in the middle buffers it. And a caller who hung up still costs you.',
  },
  { from: 62.0, to: 68.0, text: 'The bill is a function of length, not of request count.' },
  { from: 68.0, to: 74.0, text: 'An output token costs several times what an input token costs.' },
  { from: 74.0, to: 80.0, text: 'Same traffic, longer prompts, and the invoice doubles.' },
  { from: 80.0, to: 86.0, text: 'So plan in tokens. Fifty requests a second is billions a day.' },
  { from: 86.0, to: 92.0, text: 'And plan on the distribution, because the spread is tenfold.' },
  {
    from: 92.0,
    to: 98.5,
    text: 'Know your first token, your token ceiling, and your timeout.',
  },
];

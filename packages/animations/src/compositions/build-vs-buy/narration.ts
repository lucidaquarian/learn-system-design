import type { Cue } from '../../lib/narration';

/** Timed captions for the Build vs Buy video. Seconds, in order, non-overlapping.
 *  The scene timings in index.tsx are keyed to these, so changing a cue means
 *  checking the scene it belongs to. */
export const cues: Cue[] = [
  { from: 2.4, to: 7.6, text: 'The estimate says three engineer-months. That is the number everyone quotes.' },
  {
    from: 7.6,
    to: 13.4,
    text: 'Here is the same capability over three years: operating it, patching it, being paged by it.',
  },
  {
    from: 13.4,
    to: 19.6,
    text: 'The build was a sixth of it. The vendor price you were comparing covers all of it.',
  },
  {
    from: 19.6,
    to: 25.8,
    text: 'So ask a different question. Does building this make a customer choose us?',
  },
  {
    from: 25.8,
    to: 32.4,
    text: 'On the left, what your product is for. Building these is the job.',
  },
  {
    from: 32.4,
    to: 39.6,
    text: 'On the right, work that is hard, necessary, and identical at every company.',
  },
  {
    from: 39.6,
    to: 46.0,
    text: 'No upside for doing it well, real damage for doing it badly. Buy those.',
  },
  {
    from: 46.0,
    to: 52.4,
    text: 'Now price the exit. Seventeen call sites is seventeen migrations.',
  },
  {
    from: 52.4,
    to: 59.0,
    text: 'One thin adapter in your own language, and the rest never learns the vendor name.',
  },
  {
    from: 59.0,
    to: 65.6,
    text: 'It does not make leaving free. It makes leaving weeks instead of quarters.',
  },
  {
    from: 65.6,
    to: 72.0,
    text: 'Then write down what would change the answer, with a number on each.',
  },
  {
    from: 72.0,
    to: 79.4,
    text: 'A spend threshold, a volume where the pricing turns, a feature they will not build.',
  },
  {
    from: 79.4,
    to: 86.6,
    text: 'If nothing would change your mind, you did not decide. You had a preference.',
  },
];

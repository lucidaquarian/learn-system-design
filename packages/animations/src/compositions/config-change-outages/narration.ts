import type { Cue } from '../../lib/narration';

/** Timed captions for the When Config Changes Take Down Production video.
 *  Seconds, in order, non-overlapping. Scene timings are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.4,
    text: 'A binary release passes through review, a build, tests, staging, a canary and a gradual rollout.',
  },
  {
    from: 8.4,
    to: 14.4,
    text: 'A configuration change is a value in a form, applied to every host inside one polling interval.',
  },
  {
    from: 14.4,
    to: 22.4,
    text: 'It changes what production does as surely as code, and it carries none of the safeguards.',
  },
  {
    from: 22.4,
    to: 28.4,
    text: 'Four shapes account for most of these. A limit fails by arithmetic, across a whole fleet at once.',
  },
  {
    from: 28.4,
    to: 33.4,
    text: 'A flag fails by reaching a code path that has never run under production load.',
  },
  {
    from: 33.4,
    to: 38.4,
    text: 'A routing rule sends traffic nowhere. A certificate fails while nobody is touching anything.',
  },
  {
    from: 38.4,
    to: 44.4,
    text: 'Minute four: a connection limit goes from two hundred to two thousand, to clear one warning.',
  },
  {
    from: 44.4,
    to: 50.4,
    text: 'Every host polls within thirty seconds, allocates two thousand buffers, and is killed for it.',
  },
  {
    from: 50.4,
    to: 56.4,
    text: 'Minute six: the page fires, and nobody suspects configuration. It is not in the deploy log.',
  },
  {
    from: 56.4,
    to: 62.4,
    text: 'Minute eight: the rollback fails. The console that serves the undo runs on the fleet it killed.',
  },
  {
    from: 62.4,
    to: 66.4,
    text: 'Fifteen minutes to reverse a change that took one second to make.',
  },
  {
    from: 66.4,
    to: 72.4,
    text: 'So the path back has to keep working on the day everything else has stopped.',
  },
  {
    from: 72.4,
    to: 78.4,
    text: 'It must not run on what it controls, and a client that cannot reach it keeps its last good value.',
  },
  {
    from: 78.4,
    to: 84.4,
    text: 'Reversal is a stored version you promote, not a number somebody retypes at three in the morning.',
  },
  {
    from: 84.4,
    to: 91.6,
    text: 'And if nobody has ever tried it, the path back is a hypothesis rather than a plan.',
  },
];

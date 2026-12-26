import type { Cue } from '../../lib/narration';

/** Timed captions for the Secrets Management and Key Rotation video. Seconds, in order,
 *  non-overlapping. Total run time must land between 45 and 120 seconds.
 *
 *  Scene boundaries in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.5,
    text: 'Someone commits a database password. A year later, a reviewer removes it.',
  },
  {
    from: 8.5,
    to: 15.0,
    text: 'It is still in the history: in every clone, every fork, every build cache.',
  },
  {
    from: 15.0,
    to: 22.0,
    text: 'And the commit that removed it points straight at the line. Deleting changes nothing.',
  },
  {
    from: 22.0,
    to: 28.5,
    text: 'So the question is not how well a secret is hidden.',
  },
  {
    from: 28.5,
    to: 35.0,
    text: 'It is how many places the value exists, and how long a copy stays valid.',
  },
  {
    from: 35.0,
    to: 41.5,
    text: 'Environment variables are a real improvement, and every child process inherits them.',
  },
  {
    from: 41.5,
    to: 48.0,
    text: 'The best answer is a credential issued on demand that expires within the hour.',
  },
  {
    from: 48.0,
    to: 54.5,
    text: 'Rotation done as a single switch is an outage waiting for a slow consumer.',
  },
  {
    from: 54.5,
    to: 61.0,
    text: 'So accept two valid keys at once. Issue the second one first.',
  },
  {
    from: 61.0,
    to: 67.5,
    text: 'Roll consumers onto it at whatever pace your deploys actually move.',
  },
  {
    from: 67.5,
    to: 74.0,
    text: 'Then watch until use of the old key is zero, and stays zero past your longest cache.',
  },
  {
    from: 74.0,
    to: 80.5,
    text: 'Only then revoke it. Without the measurement, that last step is a guess.',
  },
  {
    from: 80.5,
    to: 87.0,
    text: 'For data, give each object its own key, and wrap that key with one that never leaves.',
  },
  {
    from: 87.0,
    to: 93.5,
    text: 'Rotating the top means re-encrypting small keys, not terabytes.',
  },
  {
    from: 93.5,
    to: 100.0,
    text: 'And a leaked data key costs you one object rather than the whole store.',
  },
  {
    from: 100.0,
    to: 106.0,
    text: 'When one does leak: rotate first, investigate second.',
  },
  {
    from: 106.0,
    to: 112.0,
    text: 'And assume it was used. Scanners find a pushed key in seconds, not hours.',
  },
  {
    from: 112.0,
    to: 118.0,
    text: 'Ask of every secret: what does it reach, how will we know, how long to replace it?',
  },
];

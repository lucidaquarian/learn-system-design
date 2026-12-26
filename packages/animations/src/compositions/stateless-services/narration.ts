import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the Stateless Services and Session Stores video. Seconds,
 * in order, non-overlapping. The scene boundaries in index.tsx are keyed to
 * these, so moving a cue means checking the scene it belongs to.
 */
export const cues: Cue[] = [
  { from: 2.4, to: 7.2, text: 'Two instances behind a balancer. A user signs in, and instance A answers.' },
  {
    from: 7.2,
    to: 12.5,
    text: "The session lives in that instance's memory. The cookie points at nothing else.",
  },
  {
    from: 12.5,
    to: 18.0,
    text: 'The next click lands on instance B, which has never heard of it. Signed out.',
  },
  {
    from: 18.0,
    to: 22.4,
    text: 'Pinning the user to one instance pins the problem along with them.',
  },
  {
    from: 22.4,
    to: 28.0,
    text: 'So the test is one question: does the response depend on which instance answered?',
  },
  { from: 28.0, to: 34.0, text: 'Take the session out of the instance. It can go to a shared store.' },
  {
    from: 34.0,
    to: 40.0,
    text: 'Or into a signed token the client carries, with no server-side copy at all.',
  },
  { from: 40.0, to: 45.0, text: 'Both let any instance serve any request. They fail differently.' },
  { from: 45.0, to: 51.0, text: 'The store costs a lookup on every authenticated request.' },
  {
    from: 51.0,
    to: 57.5,
    text: 'What it buys is revocation. Deleting the key takes effect on the next request.',
  },
  {
    from: 57.5,
    to: 64.0,
    text: 'The token costs nothing per request, and cannot be withdrawn before it expires.',
  },
  { from: 64.0, to: 69.5, text: 'So ask how fast a revocation has to take effect, and pay for that.' },
  { from: 69.5, to: 75.0, text: 'Moving the sessions is not the whole job. Four things stay stateful.' },
  {
    from: 75.0,
    to: 81.0,
    text: 'Pools multiply against a database that cannot. Each instance warms its own cache.',
  },
  {
    from: 81.0,
    to: 86.5,
    text: 'In-flight work is lost without draining, and a nightly job now runs on every instance.',
  },
  {
    from: 86.5,
    to: 92.0,
    text: 'A deploy, an autoscaler, a failed health check: every one of them removes an instance.',
  },
  { from: 92.0, to: 97.5, text: 'Ask it of every process before you scale anything.' },
];

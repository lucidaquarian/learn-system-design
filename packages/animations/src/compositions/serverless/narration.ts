import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the Serverless Trade-offs video. Seconds, in order,
 * non-overlapping. Scene boundaries are keyed to these.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.2,
    text: 'Two bills, same company, same month. One service costs 380 dollars, the other seven.',
  },
  { from: 8.2, to: 14.0, text: 'They are not the same workload, and that is the whole lesson.' },
  {
    from: 14.0,
    to: 20.0,
    text: 'Two units move. The thing you deploy becomes a function, not a server.',
  },
  {
    from: 20.0,
    to: 26.5,
    text: 'And the thing you are billed for becomes a request, not an hour a machine was on.',
  },
  { from: 26.5, to: 32.5, text: 'So idle costs nothing, which is the largest change of the two.' },
  {
    from: 32.5,
    to: 38.5,
    text: 'But when no copy is running, the platform has to build one before your code runs.',
  },
  {
    from: 38.5,
    to: 45.0,
    text: 'Tens of milliseconds for a small handler. Several seconds for a large one.',
  },
  {
    from: 45.0,
    to: 51.5,
    text: 'That is not a median problem. It is a tail problem, and a load test keeps you warm.',
  },
  {
    from: 51.5,
    to: 58.0,
    text: 'Cold starts cluster at a traffic ramp, after a deploy, and when the platform scales out.',
  },
  {
    from: 58.0,
    to: 64.5,
    text: 'Three constraints are not negotiable: no local state, a time limit, and connections.',
  },
  {
    from: 64.5,
    to: 71.0,
    text: 'A thousand concurrent copies want a thousand connections from a database that takes two hundred.',
  },
  {
    from: 71.0,
    to: 77.5,
    text: 'Then the cost curve. Per unit of compute, a function is several times an instance.',
  },
  {
    from: 77.5,
    to: 84.0,
    text: 'What the premium buys is paying nothing when nothing is happening.',
  },
  {
    from: 84.0,
    to: 90.5,
    text: 'So spiky and intermittent favours functions, and steady and high favours instances.',
  },
  {
    from: 90.5,
    to: 96.5,
    text: 'You stop operating instances. You also stop controlling them.',
  },
  {
    from: 96.5,
    to: 102.5,
    text: 'So ask what this workload\u2019s utilisation is, and what a cold start does to the tail.',
  },
];

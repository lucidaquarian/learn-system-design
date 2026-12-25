import type { Cue } from '../../lib/narration';

/** Timed captions for the Retries, Jitter, Timeouts, and Retry Storms video.
 *  Seconds, in order, non-overlapping; the scenes in index.tsx key to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'A service serving a thousand requests a second starts refusing connections.',
  },
  { from: 8.0, to: 14.0, text: 'The blip lasts five seconds. Five thousand requests fail, and every caller retries.' },
  {
    from: 14.0,
    to: 19.0,
    text: 'They all started their clocks at the same instant, so they all arrive at the same instant.',
  },
  {
    from: 19.0,
    to: 24.4,
    text: 'It is being asked for twice the capacity it has when healthy, while it is serving nothing.',
  },
  {
    from: 24.4,
    to: 30.0,
    text: 'Before the retry there is a timeout, and that is where most of the damage gets decided.',
  },
  {
    from: 30.0,
    to: 36.0,
    text: 'Read it off the latency distribution: a little above the ninety-ninth percentile.',
  },
  {
    from: 36.0,
    to: 42.4,
    text: 'Too high and your threads park. Too low and you turn slow successes into failures, then retry them.',
  },
  {
    from: 42.4,
    to: 48.0,
    text: 'Exponential backoff waits longer between attempts. It cuts how much one client sends.',
  },
  { from: 48.0, to: 54.0, text: 'What it does not do is separate your clients from each other.' },
  {
    from: 54.0,
    to: 60.0,
    text: 'A thousand callers that all backed off two hundred milliseconds retry at the same instant.',
  },
  {
    from: 60.0,
    to: 66.4,
    text: 'Jitter breaks the coincidence. Wait a random time inside the interval, and the cohort spreads.',
  },
  {
    from: 66.4,
    to: 72.0,
    text: 'Neither one caps how many retries there are. Three per request is four times the load.',
  },
  { from: 72.0, to: 78.0, text: 'A retry budget caps retries as a share of successes. Ten percent.' },
  { from: 78.0, to: 82.4, text: 'During an outage there are no successes, so the budget closes by itself.' },
  {
    from: 82.4,
    to: 88.0,
    text: 'The gateway gives up after three seconds. Everything below it keeps working.',
  },
  { from: 88.0, to: 94.0, text: 'On a request nobody is waiting for, and may even retry.' },
  {
    from: 94.0,
    to: 102.4,
    text: 'Pass the deadline down and subtract what you have spent. Then everything stops at once.',
  },
  {
    from: 102.4,
    to: 110.0,
    text: 'A retry is a bet. Place it late, place it spread out, and know when to stop placing it.',
  },
];

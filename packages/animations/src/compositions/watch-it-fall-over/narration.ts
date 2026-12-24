import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the Load-Testing Until It Breaks video. Seconds, in order,
 * non-overlapping. The scene timings in index.tsx are keyed to these.
 *
 * Last of four: this is the system the previous three videos built, pushed past
 * its capacity on purpose.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.5,
    text: 'This is the system the last three lessons built. Nobody knows what it can take.',
  },
  {
    from: 7.5,
    to: 13.0,
    text: 'So point a load generator at a copy of it, and turn the pressure up.',
  },
  {
    from: 13.0,
    to: 18.5,
    text: 'Not a closed test. Fixed users who wait politely slow down when your system does.',
  },
  {
    from: 18.5,
    to: 24.0,
    text: 'Use an open model: a fixed arrival rate, whether or not anything comes back.',
  },
  {
    from: 24.0,
    to: 29.5,
    text: 'Read three numbers together. Completed throughput, latency percentiles, error rate.',
  },
  {
    from: 29.5,
    to: 35.5,
    text: 'Five hundred a second. A thousand. Eighteen hundred. Latency barely moves.',
  },
  {
    from: 35.5,
    to: 41.5,
    text: 'Two thousand. Throughput stops climbing, and the ninety-ninth percentile jumps to five seconds.',
  },
  {
    from: 41.5,
    to: 47.5,
    text: 'Twenty-four hundred. Nine hundred milliseconds at the median, and seventeen percent errors.',
  },
  {
    from: 47.5,
    to: 53.5,
    text: 'Three thousand, and completed throughput falls. Past the edge, pushing harder gets less done.',
  },
  {
    from: 53.5,
    to: 59.5,
    text: 'Below capacity the queue clears between arrivals. Above it, it never does.',
  },
  {
    from: 59.5,
    to: 66.0,
    text: 'Requests in flight is arrival rate times time inside. Forty-three becomes almost ten thousand.',
  },
  {
    from: 66.0,
    to: 72.0,
    text: 'Everyone guessed the database. The database was twelve percent busy.',
  },
  {
    from: 72.0,
    to: 78.0,
    text: 'Two pool connections in use out of ten, and the cache still at ninety-six percent.',
  },
  {
    from: 78.0,
    to: 84.0,
    text: 'The app instance CPU was pinned at a hundred. That was the bottleneck.',
  },
  {
    from: 84.0,
    to: 90.0,
    text: 'Two instances, nothing else changed, and capacity nearly doubled. Confirmed.',
  },
  {
    from: 90.0,
    to: 96.0,
    text: 'Ninety-eight percent come back in twenty-two milliseconds. Two percent take over five seconds.',
  },
  {
    from: 96.0,
    to: 101.5,
    text: 'The mean is a hundred and twenty. Not one request took a hundred and twenty.',
  },
  {
    from: 101.5,
    to: 108.0,
    text: 'To a person it is a spinner, then an error, then a reload that adds one more request.',
  },
];

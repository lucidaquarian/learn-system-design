import type { Cue } from '../../lib/narration';

/** Timed captions for the Circuit Breakers and Bulkheads video. Seconds, in
 *  order, non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Payments is down. Every call to it now takes the full two-second timeout.',
  },
  { from: 8.0, to: 14.0, text: 'Twenty requests a second, two seconds each, forty worker threads.' },
  {
    from: 14.0,
    to: 22.4,
    text: 'Within four seconds every thread is parked, and the requests that never touch payments are queued behind them.',
  },
  {
    from: 22.4,
    to: 28.0,
    text: 'A circuit breaker counts the failures and, past a threshold, stops making the call.',
  },
  { from: 28.0, to: 34.0, text: 'Closed is normal. Five failures in a row, and it opens.' },
  {
    from: 34.0,
    to: 40.0,
    text: 'Open means the caller gets an error immediately. Microseconds, and no thread held.',
  },
  {
    from: 40.0,
    to: 46.0,
    text: 'After a cooldown it goes half-open and lets exactly one call through.',
  },
  {
    from: 46.0,
    to: 52.4,
    text: 'That probe fails, so it waits again. The next one succeeds, and the breaker closes.',
  },
  { from: 52.4, to: 58.0, text: 'Failing fast says nothing about what to fail with.' },
  {
    from: 58.0,
    to: 63.0,
    text: 'A stale rate, an empty carousel, a missing field, or an honest error.',
  },
  {
    from: 63.0,
    to: 68.4,
    text: 'Each is a product decision, and the middle of an incident is the wrong time to make it.',
  },
  { from: 68.4, to: 74.0, text: 'Breakers are per dependency. Threads are not.' },
  {
    from: 74.0,
    to: 80.0,
    text: 'One slow dependency can take the whole pool before its own breaker has tripped.',
  },
  {
    from: 80.0,
    to: 86.4,
    text: 'A bulkhead gives each dependency its own allocation, so its worst case is its own.',
  },
  {
    from: 86.4,
    to: 92.0,
    text: 'Breakers that never close, because nothing is left to trigger the probe.',
  },
  { from: 92.0, to: 98.4, text: 'And breakers that flap, because one probe decided for all the traffic.' },
  {
    from: 98.4,
    to: 105.4,
    text: 'The bulkhead matters more. It is the one that works when your thresholds are wrong.',
  },
];

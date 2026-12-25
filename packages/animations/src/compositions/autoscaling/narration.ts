import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the Autoscaling Policies video. Seconds, in order,
 * non-overlapping. The scene boundaries in index.tsx are keyed to these.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.5,
    text: 'The service is slow, and CPU is at forty-four percent. The autoscaler never fired.',
  },
  {
    from: 7.5,
    to: 13.0,
    text: 'CPU is not what ran out. Every worker is blocked, waiting on the database.',
  },
  {
    from: 13.0,
    to: 18.5,
    text: 'Concurrency is the signal here, and it has been pinned for ten minutes.',
  },
  {
    from: 18.5,
    to: 24.0,
    text: 'Ask it of any metric: if this doubled, would more instances bring it down?',
  },
  {
    from: 24.0,
    to: 30.0,
    text: 'The second constraint is time. A new instance is not capacity when it is created.',
  },
  {
    from: 30.0,
    to: 36.0,
    text: 'It boots, warms, fills its pool and passes a health check. Call it eight minutes.',
  },
  {
    from: 36.0,
    to: 42.0,
    text: 'Here is that spike with an eight-minute warm-up. The fleet arrives after it is over.',
  },
  { from: 42.0, to: 48.0, text: 'You paid for the capacity, and it did not serve the traffic.' },
  {
    from: 48.0,
    to: 54.0,
    text: 'So react to surprises, and schedule the part of the day you already know about.',
  },
  {
    from: 54.0,
    to: 60.0,
    text: 'Scheduled capacity is in place before the doors open, with no loop to converge.',
  },
  {
    from: 60.0,
    to: 64.0,
    text: 'Predictive scaling refines a system that already works. It does not replace one.',
  },
  { from: 64.0, to: 68.0, text: 'And every loop with a delay in it can oscillate.' },
  {
    from: 68.0,
    to: 74.0,
    text: 'Add instances, the metric drops, remove them, it rises. The fleet sawtooths.',
  },
  {
    from: 74.0,
    to: 80.0,
    text: 'A cooldown and an evaluation window damp it. Asymmetry matters more.',
  },
  {
    from: 80.0,
    to: 86.0,
    text: 'Scaling out too fast costs instance-minutes. Scaling in too fast costs an outage.',
  },
  {
    from: 86.0,
    to: 92.0,
    text: 'And none of it moves the database. Ten times the fleet is ten times the connections.',
  },
  { from: 92.0, to: 97.5, text: 'So the maximum comes from the dependencies, not from the budget.' },
];

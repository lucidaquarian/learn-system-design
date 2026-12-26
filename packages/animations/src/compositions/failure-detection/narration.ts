import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the failure detection video. Seconds, in order,
 * non-overlapping. The scene timings in index.tsx are keyed to these.
 */
export const cues: Cue[] = [
  { from: 2.4, to: 8.0, text: 'A node stops answering. Is it dead, or is it busy?' },
  {
    from: 8.0,
    to: 14.0,
    text: 'You cannot tell. A missing message looks the same whichever it is.',
  },
  {
    from: 14.0,
    to: 20.0,
    text: 'So the question is what you do when you cannot tell, and what being wrong costs.',
  },
  {
    from: 20.0,
    to: 26.5,
    text: 'Heartbeats: a small message on a fixed interval, and a timeout that suspects.',
  },
  {
    from: 26.5,
    to: 33.0,
    text: 'A short timeout recovers fast and evicts healthy nodes that paused for a moment.',
  },
  {
    from: 33.0,
    to: 39.5,
    text: 'A long one avoids that and leaves a dead node taking requests the whole time.',
  },
  {
    from: 39.5,
    to: 46.0,
    text: 'The false positive usually costs more: eviction, rebalance, load, more evictions.',
  },
  {
    from: 46.0,
    to: 52.5,
    text: 'Which is why a timeout tuned on an idle cluster fails on the day you need it.',
  },
  {
    from: 52.5,
    to: 59.0,
    text: 'Phi-accrual stops answering yes or no and reports a suspicion level instead.',
  },
  {
    from: 59.0,
    to: 65.5,
    text: 'Phi one is about a one in ten chance of being wrong. Phi three, one in a thousand.',
  },
  {
    from: 65.5,
    to: 72.0,
    text: 'So the load balancer acts at one and the election at eight, off the same numbers.',
  },
  {
    from: 72.0,
    to: 78.5,
    text: 'And it adapts: a three-second gap is alarming on one link and ordinary on another.',
  },
  {
    from: 78.5,
    to: 85.0,
    text: 'Heartbeating everyone from everyone is quadratic, so large clusters gossip instead.',
  },
  {
    from: 85.0,
    to: 91.5,
    text: 'Each node tells a few random peers what it knows. A thousand nodes converge in rounds.',
  },
  {
    from: 91.5,
    to: 98.0,
    text: 'But converging is not agreeing. For seconds, different nodes hold different views.',
  },
  {
    from: 98.0,
    to: 104.5,
    text: 'Good enough for routing. Never good enough for deciding who is in charge.',
  },
];

import type { Cue } from '../../lib/narration';

/** Timed captions for the Anatomy of a Retry Storm video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Nine hundred attempts a second, in front of a service that serves twelve hundred.',
  },
  {
    from: 8.0,
    to: 14.0,
    text: 'Comfortable. But the client retries twice, so nine hundred can become two thousand seven hundred.',
  },
  {
    from: 14.0,
    to: 22.4,
    text: 'That ratio had been true for two years. It needed one bad minute to become an outage.',
  },
  {
    from: 22.4,
    to: 28.4,
    text: 'Minute six: a routine deploy takes a third of the payments fleet out of rotation.',
  },
  {
    from: 28.4,
    to: 34.4,
    text: 'Minute seven: latency crosses the three-second timeout, and every slow call becomes three.',
  },
  {
    from: 34.4,
    to: 40.4,
    text: 'Minute nine: the alert fires. The attempt rate had been climbing for three minutes already.',
  },
  {
    from: 40.4,
    to: 46.4,
    text: 'Minute twelve: the deploy is finished, the fleet is whole, and it serves one request in twenty.',
  },
  {
    from: 46.4,
    to: 52.4,
    text: 'Minute sixteen: retries go to zero at the edge, offered load falls, and the queues drain.',
  },
  {
    from: 52.4,
    to: 58.4,
    text: 'Three graphs. The distance between what arrived and what was answered is the incident.',
  },
  {
    from: 58.4,
    to: 64.4,
    text: 'If offered load climbs while success falls, the system is amplifying. Capacity is not what is short.',
  },
  {
    from: 64.4,
    to: 72.4,
    text: 'And a latency graph that goes flat at a round number is measuring the timeout, not the service.',
  },
  {
    from: 72.4,
    to: 78.4,
    text: 'During the incident the only question is what reduces offered load, and whether you can reach it.',
  },
  {
    from: 78.4,
    to: 84.4,
    text: 'Afterwards the question is why nine hundred a second was ever able to become two thousand seven hundred.',
  },
  {
    from: 84.4,
    to: 88.4,
    text: 'A budget bounds it. Jitter spreads it. Headroom for it is the honest version of adding capacity.',
  },
  {
    from: 88.4,
    to: 95.6,
    text: 'So ask what multiple of normal load your own clients generate on the day you start failing.',
  },
];

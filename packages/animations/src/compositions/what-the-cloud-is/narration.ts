import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the What "the Cloud" Actually Means video. Seconds, in
 * order, non-overlapping. The scene boundaries in index.tsx are keyed to these.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.0,
    text: 'Three copies of the database, and all three in the same availability zone.',
  },
  { from: 7.0, to: 11.0, text: 'The zone loses power. All three go away together.' },
  {
    from: 11.0,
    to: 14.5,
    text: 'Redundancy on the invoice. A single point of failure in reality.',
  },
  { from: 14.5, to: 20.0, text: 'The cloud is not a place. It is somebody else’s computers,' },
  {
    from: 20.0,
    to: 25.0,
    text: 'rented by the hour, so capacity is an expense rather than a purchase,',
  },
  {
    from: 25.0,
    to: 32.0,
    text: 'with an API in front — which is the part that actually changed the industry.',
  },
  { from: 32.0, to: 37.0, text: 'You buy four things. Compute, priced by the time it exists.' },
  { from: 37.0, to: 41.0, text: 'Storage, priced by the gigabyte and by the request.' },
  {
    from: 41.0,
    to: 45.0,
    text: 'Network. And managed services — someone else running the software.',
  },
  {
    from: 45.0,
    to: 50.5,
    text: 'The service models are easier to remember as a question about patching.',
  },
  {
    from: 50.5,
    to: 56.0,
    text: 'With infrastructure, they run the hardware and you run the operating system.',
  },
  {
    from: 56.0,
    to: 63.0,
    text: 'With a platform, they run the runtime too. With software as a service, all of it.',
  },
  {
    from: 63.0,
    to: 69.0,
    text: 'A region is a place. An availability zone is a failure domain inside it.',
  },
  {
    from: 69.0,
    to: 75.0,
    text: 'Spread across zones and you survive losing a building, for almost no latency.',
  },
  {
    from: 75.0,
    to: 80.0,
    text: 'Spread across regions and you survive losing a city, and pay in milliseconds.',
  },
  {
    from: 80.0,
    to: 85.5,
    text: 'Renting has three bills. Data leaving is charged; data arriving usually is not.',
  },
  { from: 85.5, to: 90.0, text: 'Your hardware is shared, so a neighbour can move your latency.' },
  { from: 90.0, to: 95.0, text: 'And the more managed the service, the more it costs to leave.' },
  {
    from: 95.0,
    to: 101.0,
    text: 'Three replicas is not a statement about availability until you say where they are.',
  },
];

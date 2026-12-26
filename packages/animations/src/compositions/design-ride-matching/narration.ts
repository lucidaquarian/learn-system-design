import type { Cue } from '../../lib/narration';

/** Timed captions for the Design Ride Matching video. Seconds, in order,
 *  non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.5,
    text: 'Two numbers, three orders of magnitude apart, decide this design.',
  },
  {
    from: 8.5,
    to: 15,
    text: 'A hundred and fifty thousand location updates a second, which nobody will ever read again.',
  },
  {
    from: 15,
    to: 21,
    text: 'And six hundred matches a second, each of which must never be made twice.',
  },
  {
    from: 21,
    to: 26,
    text: 'A lost ping is replaced four seconds later, so it never goes anywhere durable.',
  },
  {
    from: 26,
    to: 32.5,
    text: 'Nearby is not a range on latitude and a range on longitude.',
  },
  {
    from: 32.5,
    to: 39,
    text: 'Divide the map into named cells, index drivers by cell, and read the surrounding cells too.',
  },
  {
    from: 39,
    to: 45,
    text: 'The problem is density, not volume. One cell holds ten thousand drivers and its neighbour holds none.',
  },
  {
    from: 45,
    to: 50,
    text: 'So subdivide the hot cells, and shard by market, so one city\u2019s peak stays in one city.',
  },
  {
    from: 50,
    to: 56.5,
    text: 'Greedy matching gives each request the nearest driver as it arrives.',
  },
  { from: 56.5, to: 63, text: 'Locally optimal, which is not the same as good.' },
  {
    from: 63,
    to: 69,
    text: 'Batching collects a few seconds of requests and assigns the whole set at once.',
  },
  {
    from: 69,
    to: 74,
    text: 'Better total pickup time, worse for the luckiest request. The window is the knob.',
  },
  {
    from: 74,
    to: 81,
    text: 'After the match, every transition is a compare-and-set on the trip\u2019s current state.',
  },
  {
    from: 81,
    to: 88,
    text: 'That is what makes one driver, one trip hold - and it costs almost nothing.',
  },
  {
    from: 88,
    to: 96,
    text: 'Offers expire on the server, because a phone with no signal cannot decline.',
  },
  {
    from: 96,
    to: 103,
    text: 'If a lost write breaks nothing, why is it going anywhere durable?',
  },
];

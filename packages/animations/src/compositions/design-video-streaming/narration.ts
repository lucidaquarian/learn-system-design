import type { Cue } from '../../lib/narration';

/** Timed captions for the Design Video Streaming video. Seconds, in
 *  order, non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.5,
    text: 'Three systems share one name, and they have almost nothing in common.',
  },
  {
    from: 8.5,
    to: 15,
    text: 'Upload is a long transfer that will fail. Transcode is a batch pipeline. Delivery is somebody else\u2019s network.',
  },
  {
    from: 15,
    to: 21.5,
    text: 'Six renditions turn one hour of source into about twelve gigabytes stored.',
  },
  {
    from: 21.5,
    to: 28,
    text: 'That is nearly six petabytes a day, before anyone watches anything.',
  },
  {
    from: 28,
    to: 35,
    text: 'And a billion viewing hours is over an exabyte a day leaving the network.',
  },
  {
    from: 35,
    to: 41.5,
    text: 'Bandwidth is the architecture. The compute bill is the smaller problem.',
  },
  {
    from: 41.5,
    to: 48,
    text: 'Chunking pays twice. Resumable uploads, and then one job per segment per rendition.',
  },
  {
    from: 48,
    to: 55,
    text: 'An hour of video becomes two thousand jobs that run at once. Hours become minutes.',
  },
  {
    from: 55,
    to: 62,
    text: 'The player fetches a manifest, then measures its own throughput and buffer.',
  },
  {
    from: 62,
    to: 69,
    text: 'The control loop is in the client, because only the client can see the network it is on.',
  },
  {
    from: 69,
    to: 76,
    text: 'Step up slowly, step down fast. A stall is worse than a lower resolution.',
  },
  {
    from: 76,
    to: 83,
    text: 'Segments are immutable, so the edge can hold them forever with no invalidation.',
  },
  {
    from: 83,
    to: 90,
    text: 'The head of the catalogue is always cached. The long tail is always a miss.',
  },
  {
    from: 90,
    to: 97,
    text: 'Going from ninety-five to ninety-eight per cent cuts origin bandwidth by sixty.',
  },
  {
    from: 97,
    to: 104,
    text: 'So ask what one unit costs to serve, and which part of the system that cost is in.',
  },
];

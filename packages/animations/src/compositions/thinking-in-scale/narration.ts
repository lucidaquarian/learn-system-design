import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the Thinking in Orders of Magnitude video. Seconds, in
 * order, non-overlapping. The scene timings in index.tsx are keyed to these, so
 * changing a cue means checking the scene it belongs to.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.0,
    text: 'Two engineers, one requirement: it has to handle a lot of traffic.',
  },
  {
    from: 7.0,
    to: 12.5,
    text: 'One brings a single server. The other brings a partitioned write path and a second region.',
  },
  { from: 12.5, to: 19.0, text: 'Neither is wrong. The requirement was missing an exponent.' },
  {
    from: 19.0,
    to: 25.0,
    text: 'Three quantities all get called speed, and none of them sets another.',
  },
  {
    from: 25.0,
    to: 31.0,
    text: 'Latency is how long one operation takes. Throughput is how many finish each second.',
  },
  {
    from: 31.0,
    to: 37.5,
    text: 'Bandwidth is bytes per second. A lorry full of disks has plenty of it, and dreadful latency.',
  },
  {
    from: 37.5,
    to: 43.5,
    text: 'One relation joins the first two: requests in flight equals arrival rate times time in the system.',
  },
  {
    from: 43.5,
    to: 49.0,
    text: 'Five hundred a second, two hundred milliseconds each: a hundred requests in flight.',
  },
  { from: 49.0, to: 54.5, text: 'Halve the latency and the same load needs half as many workers.' },
  {
    from: 54.5,
    to: 60.5,
    text: 'Now round to powers of ten, because that is where a design changes shape.',
  },
  {
    from: 60.5,
    to: 66.5,
    text: 'A thousand a second is still one machine, but its configured limits start to bite.',
  },
  {
    from: 66.5,
    to: 72.5,
    text: 'Ten thousand needs more than one machine, so the application has to be stateless.',
  },
  {
    from: 72.5,
    to: 79.0,
    text: 'Past a hundred thousand, how the data is split becomes the design.',
  },
  {
    from: 79.0,
    to: 85.5,
    text: 'Thirty percent out changes nothing here. A hundredfold out changes everything.',
  },
  { from: 85.5, to: 92.0, text: 'So ask for the exponent, not the adjective.' },
];

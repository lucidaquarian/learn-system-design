import type { Cue } from '../../lib/narration';

/** Timed captions for the Design a Web Crawler video. Seconds, in order, non-overlapping.
 *  The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.0, text: 'Fetch a page, extract its links, push them on a queue, repeat.' },
  {
    from: 8.0,
    to: 13.5,
    text: 'A page yields about ten links, so the queue grows ten times faster than it drains.',
  },
  {
    from: 13.5,
    to: 18.0,
    text: 'A billion pages on a fourteen-day cycle is eight hundred and thirty fetches a second.',
  },
  {
    from: 18.0,
    to: 24.0,
    text: 'The frontier answers one question under two constraints that disagree.',
  },
  { from: 24.0, to: 30.0, text: 'Priority is global, and the best thousand URLs are often one site.' },
  {
    from: 30.0,
    to: 36.0,
    text: 'Politeness is per host, so that site will give you one page every two seconds.',
  },
  {
    from: 36.0,
    to: 42.0,
    text: 'Front queues by priority, back queues by host, and a timer saying when each may go again.',
  },
  {
    from: 42.0,
    to: 48.0,
    text: 'Throughput is then the number of hosts in flight, and not your bandwidth.',
  },
  { from: 48.0, to: 54.0, text: 'Ten billion URLs seen resolve to about four billion pages.' },
  {
    from: 54.0,
    to: 60.0,
    text: 'Canonicalise first. It is plain string handling, and it removes the most.',
  },
  {
    from: 60.0,
    to: 67.0,
    text: 'A bloom filter holds four billion in five gigabytes, and skips one per cent by mistake.',
  },
  {
    from: 67.0,
    to: 73.0,
    text: 'Then hash the content, because mirrors serve the same bytes under new addresses.',
  },
  {
    from: 73.0,
    to: 78.5,
    text: 'Some sites make URLs only because you asked. A calendar has no last page.',
  },
  {
    from: 78.5,
    to: 83.5,
    text: 'A session id in the path is a new address every visit, and filters multiply.',
  },
  {
    from: 83.5,
    to: 88.0,
    text: 'You cannot list the traps, so each host gets a budget and the budget is the defence.',
  },
  {
    from: 88.0,
    to: 92.5,
    text: 'Last, when to come back. Halve the interval on a change, extend it when nothing moved.',
  },
  {
    from: 92.5,
    to: 97.0,
    text: 'Bound both ends and add jitter, or thousands of pages land on the same minute.',
  },
  {
    from: 97.0,
    to: 103.5,
    text: 'So the question is what this crawler refuses to fetch, and who decides.',
  },
];

import type { Cue } from '../../lib/narration';

/**
 * Timed captions for The Life of a Request. Seconds, in order,
 * non-overlapping. The hop scene runs 16s to 44s and changes shape at 39s,
 * when the connection goes warm; moving that cue means moving WARM in index.tsx.
 */
export const cues: Cue[] = [
  { from: 2.4, to: 7.5, text: 'A page takes nine hundred milliseconds. Where did the time go?' },
  { from: 7.5, to: 12.0, text: 'The room offers theories. Nobody has the list of hops.' },
  { from: 12.0, to: 16.0, text: 'Latency is not a property of a system. It is a sum over a path.' },
  {
    from: 16.0,
    to: 21.5,
    text: 'Here is the path: resolve the name, open a connection, negotiate TLS.',
  },
  { from: 21.5, to: 27.0, text: 'A load balancer picks an instance, and the application runs.' },
  { from: 27.0, to: 33.0, text: 'It looks in the cache, and on a miss it queries the database.' },
  {
    from: 33.0,
    to: 39.0,
    text: 'Two of those hops are round trips that have nothing to do with your code.',
  },
  {
    from: 39.0,
    to: 44.0,
    text: 'On a warm connection they are already paid, and the shape inverts.',
  },
  { from: 44.0, to: 49.5, text: 'Every layer on that path can keep an answer of its own.' },
  {
    from: 49.5,
    to: 55.5,
    text: 'The browser, the resolver, the edge, the proxy, the application, the database.',
  },
  { from: 55.5, to: 62.0, text: 'Cache as close to the user as correctness allows.' },
  { from: 62.0, to: 68.0, text: 'Then ask which work has to finish before the response is sent.' },
  {
    from: 68.0,
    to: 74.5,
    text: 'The order must be written. The email, the index and the analytics need not be.',
  },
  {
    from: 74.5,
    to: 82.0,
    text: 'Moving them off the critical path is usually the cheapest large win available.',
  },
  { from: 82.0, to: 88.5, text: 'When a page is slow, get the hop list before guessing.' },
];

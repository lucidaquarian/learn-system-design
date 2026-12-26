import type { Cue } from '../../lib/narration';

/** Timed captions for the Vector Search and Approximate Nearest Neighbours
 *  video. Seconds, in order, non-overlapping. The scene timings in index.tsx
 *  are keyed to these, so changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  { from: 2.4, to: 7.4, text: 'Two million articles. Each one is a point in a thousand dimensions.' },
  {
    from: 7.4,
    to: 12.6,
    text: 'Exact nearest-neighbour search compares the query against every single one.',
  },
  {
    from: 12.6,
    to: 18.0,
    text: 'That is twelve gigabytes read per query, and nothing an index can reuse.',
  },
  {
    from: 18.0,
    to: 24.0,
    text: 'An approximate index gives up the guarantee, and answers in milliseconds.',
  },
  { from: 24.0, to: 30.0, text: 'Two families: a graph you walk, and a set of cells you probe.' },
  {
    from: 30.0,
    to: 36.5,
    text: 'HNSW steps greedily toward the query. Hundreds of comparisons, not millions.',
  },
  {
    from: 36.5,
    to: 43.0,
    text: 'It pays in memory. The graph lives in RAM beside the vectors it indexes.',
  },
  { from: 43.0, to: 49.5, text: 'IVF clusters the corpus and scans only the nearest cells.' },
  {
    from: 49.5,
    to: 56.0,
    text: 'It pays in recall, whenever the true neighbour sits across a cell boundary.',
  },
  { from: 56.0, to: 62.5, text: 'Recall, latency, memory. Every knob trades one for another.' },
  { from: 62.5, to: 69.5, text: 'And recall is the one no dashboard will show you.' },
  {
    from: 69.5,
    to: 76.0,
    text: 'Now add a filter. Post-filtering searches first, then throws results away.',
  },
  {
    from: 76.0,
    to: 82.5,
    text: 'Ask for ten, filter to one tenant in five hundred, and get back none.',
  },
  {
    from: 82.5,
    to: 89.0,
    text: 'Pre-filtering is correct and fights the index, so real systems partition instead.',
  },
  {
    from: 89.0,
    to: 95.5,
    text: 'Ask what recall you need, at what latency, over how many vectors.',
  },
];

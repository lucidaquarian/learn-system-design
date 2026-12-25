import type { Cue } from '../../lib/narration';

/** Timed captions for the Design a Document Q&A Service video. Seconds, in
 *  order, non-overlapping. The scene timings in index.tsx are keyed to these,
 *  so changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.5, text: 'Four hundred thousand documents and a question box.' },
  { from: 8.5, to: 15.0, text: 'Four requirements decide the design, and one of them decides the timeline.' },
  {
    from: 15.0,
    to: 22.0,
    text: 'How wrong may it be? Answer that before anything else.',
  },
  { from: 22.0, to: 28.5, text: 'Now the arithmetic. Chunks first, because everything follows from them.' },
  { from: 28.5, to: 35.0, text: 'Four point seven million chunks is thirty gigabytes resident.' },
  { from: 35.0, to: 41.5, text: 'And the query load is under one a second. This is memory-bound, not query-bound.' },
  { from: 41.5, to: 48.0, text: 'Two pipelines. Ingestion may fall behind. Serving may not.' },
  { from: 48.0, to: 54.5, text: 'They share one thing: the index.' },
  { from: 54.5, to: 61.0, text: 'Publish the indexing lag as a number people can plan around.' },
  { from: 61.0, to: 67.5, text: 'Measure retrieval before you measure answers.' },
  {
    from: 67.5,
    to: 74.0,
    text: 'If the right chunk is not in the candidates, no model recovers it.',
  },
  { from: 74.0, to: 80.5, text: 'And it will often find nothing relevant at all.' },
  { from: 80.5, to: 87.0, text: 'A service that always answers is answering from somewhere else.' },
  {
    from: 87.0,
    to: 93.0,
    text: 'Threshold, require citations, and watch the abstention rate.',
  },
  { from: 93.0, to: 99.5, text: 'Retrieval first. Generation second. The interface last.' },
];

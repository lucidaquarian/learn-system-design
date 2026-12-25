import type { Cue } from '../../lib/narration';

/** Timed captions for the Retrieval-Augmented Generation End to End video.
 *  Seconds, in order, non-overlapping. The scene timings in index.tsx are keyed
 *  to these, so changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.5, text: 'Two paths. One builds the index; the other answers a question.' },
  {
    from: 8.5,
    to: 14.5,
    text: 'Ingestion: extract, chunk, embed, index. It runs on its own schedule.',
  },
  {
    from: 14.5,
    to: 20.5,
    text: 'Serving: embed the question, retrieve, re-rank, assemble, generate.',
  },
  { from: 20.5, to: 26.0, text: 'They scale differently, and they fail differently.' },
  {
    from: 26.0,
    to: 32.0,
    text: 'When an answer is wrong, the fault is usually retrieval, not the model.',
  },
  { from: 32.0, to: 38.0, text: 'Paste the right passage into the prompt by hand, and ask again.' },
  { from: 38.0, to: 44.0, text: 'If the answer is right now, you have a retrieval problem.' },
  {
    from: 44.0,
    to: 50.5,
    text: 'Vector search misses the exact string. Keyword search misses the paraphrase.',
  },
  { from: 50.5, to: 57.0, text: 'So run both, and fuse the two ranked lists by position.' },
  { from: 57.0, to: 64.0, text: 'Then re-rank the survivors with a slower, better model.' },
  { from: 64.0, to: 70.0, text: 'The context window is a budget. Everything in it competes.' },
  {
    from: 70.0,
    to: 76.0,
    text: 'More retrieved text is not more signal. It is more to be wrong about.',
  },
  { from: 76.0, to: 82.0, text: 'Decide in advance what gets dropped when the budget is full.' },
  { from: 82.0, to: 88.0, text: 'And every document has a lag before it can be answered from.' },
  {
    from: 88.0,
    to: 94.0,
    text: 'Measure it and publish it, because users will assume it is zero.',
  },
  { from: 94.0, to: 100.5, text: 'Ask where the answer was lost, before you change the model.' },
];

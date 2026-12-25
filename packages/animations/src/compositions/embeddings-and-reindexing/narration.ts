import type { Cue } from '../../lib/narration';

/** Timed captions for the Embeddings, Drift, and the Re-index Problem video.
 *  Seconds, in order, non-overlapping. The scene timings in index.tsx are keyed
 *  to these, so changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.0, text: 'A vector is not a property of the text. It is one model\u2019s output.' },
  {
    from: 8.0,
    to: 14.2,
    text: 'A second model reads the same document and produces different numbers.',
  },
  {
    from: 14.2,
    to: 21.0,
    text: 'Different width, different axes. A distance between the two means nothing.',
  },
  {
    from: 21.0,
    to: 27.5,
    text: 'So a half-migrated index does not return slightly worse results.',
  },
  {
    from: 27.5,
    to: 34.0,
    text: 'It returns a near-random sample, successfully, at normal latency.',
  },
  {
    from: 34.0,
    to: 39.0,
    text: 'Put the model, its version and the chunking into the index\u2019s name.',
  },
  {
    from: 39.0,
    to: 45.5,
    text: 'Re-embedding forty million chunks is sixteen billion tokens through a model.',
  },
  { from: 45.5, to: 52.0, text: 'The money is modest. The elapsed time is what binds you.' },
  {
    from: 52.0,
    to: 58.5,
    text: 'So build the new index beside the old one, which goes on serving.',
  },
  { from: 58.5, to: 64.0, text: 'Compare them offline, against a fixed set of known answers.' },
  { from: 64.0, to: 69.0, text: 'Then the cutover is a flag, and so is the rollback.' },
  {
    from: 69.0,
    to: 75.5,
    text: 'Chunk size and overlap are baked into the index just as firmly.',
  },
  {
    from: 75.5,
    to: 81.5,
    text: 'Re-split the documents and every vector describes a different span.',
  },
  { from: 81.5, to: 87.0, text: 'Keep the documents. The index is derived, and can be rebuilt.' },
  { from: 87.0, to: 93.5, text: 'Ask what must be recomputed, and how you will know it worked.' },
];

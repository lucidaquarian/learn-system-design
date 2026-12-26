import type { Cue } from '../../lib/narration';

/** Timed captions for the Serving a Model video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these, so
 *  changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.5, text: 'A GPU is not a stateless box. Its memory is the capacity.' },
  { from: 8.5, to: 14.5, text: 'The weights sit there permanently. What is left is for requests.' },
  {
    from: 14.5,
    to: 22.0,
    text: 'Each request holds a key-value cache, and it grows with every token.',
  },
  { from: 22.0, to: 28.5, text: 'One request, two phases, with completely different bottlenecks.' },
  {
    from: 28.5,
    to: 35.0,
    text: 'Prefill reads the whole prompt at once and saturates the arithmetic.',
  },
  {
    from: 35.0,
    to: 42.0,
    text: 'Decode emits one token at a time, re-reading the weights each step.',
  },
  { from: 42.0, to: 48.5, text: 'Which is why batching moves throughput more than anything else.' },
  { from: 48.5, to: 55.0, text: 'Static batching waits for the slowest member of the batch.' },
  {
    from: 55.0,
    to: 62.0,
    text: 'Continuous batching frees a slot the moment one request finishes.',
  },
  { from: 62.0, to: 68.0, text: 'Capacity is fixed and cannot burst. A new replica takes minutes.' },
  { from: 68.0, to: 74.0, text: 'So the queue in front is the control, and it has to be bounded.' },
  { from: 74.0, to: 80.0, text: 'Refuse early, with a number, rather than time out slowly.' },
  {
    from: 80.0,
    to: 86.0,
    text: 'And loading a second model evicts the memory you were serving from.',
  },
  { from: 86.0, to: 92.0, text: 'So a replica serves one model, or many share one base.' },
  { from: 92.0, to: 98.5, text: 'Plan capacity in tokens a second, never in requests a second.' },
];

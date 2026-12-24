import type { Cue } from '../../lib/narration';

/**
 * Timed captions for The Visual Vocabulary of This Course. Seconds, in order,
 * non-overlapping. The scene timings in index.tsx are keyed to these, and the
 * vocabulary scene keys each shape's entrance to its own cue, so moving a cue
 * means moving the shape with it.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.0,
    text: 'Seven roles. The same colour and the same shape in every diagram in this course.',
  },
  { from: 7.0, to: 10.5, text: 'Blue is a client: anything that starts a request.' },
  { from: 10.5, to: 13.5, text: 'Green is compute — a process running your code.' },
  { from: 13.5, to: 16.5, text: 'Purple is durable storage. The source of truth.' },
  { from: 16.5, to: 19.5, text: 'Amber is a cache: fast storage you are allowed to lose.' },
  { from: 19.5, to: 22.5, text: 'Teal is a queue, buffering a producer from a consumer.' },
  {
    from: 22.5,
    to: 26.0,
    text: 'Indigo routes — anything that picks where the request goes next.',
  },
  { from: 26.0, to: 29.0, text: 'Pink is the edge, close to the user. A colour, not a shape.' },
  {
    from: 29.0,
    to: 34.0,
    text: 'Now the arrows. An arrow shows who starts the conversation.',
  },
  {
    from: 34.0,
    to: 39.5,
    text: 'The application asks; the rows travel back. The arrow still points at the database.',
  },
  {
    from: 39.5,
    to: 45.0,
    text: 'Direction is dependency. If A points at B, then B failing takes A down with it.',
  },
  { from: 45.0, to: 50.5, text: 'A dashed boundary groups the things that fail together.' },
  { from: 50.5, to: 56.0, text: 'Both replicas in one zone: one power event, both copies gone.' },
  {
    from: 56.0,
    to: 62.0,
    text: 'A trust boundary marks where the caller can no longer be believed.',
  },
  { from: 62.0, to: 67.5, text: 'And four things every diagram leaves out on purpose.' },
  {
    from: 67.5,
    to: 72.0,
    text: 'How many. How long. What happens when it fails. What it costs.',
  },
  {
    from: 72.0,
    to: 78.0,
    text: 'Read in four passes: boxes, arrows, boundaries, then what is missing.',
  },
];

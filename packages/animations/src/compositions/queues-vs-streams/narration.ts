import type { Cue } from '../../lib/narration';

/** Timed captions for the Message Queues vs Event Streams video. Seconds, in
 *  order, non-overlapping. The scene timings in index.tsx are keyed to these,
 *  so changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  { from: 2.4, to: 7.0, text: 'A payment succeeds, and four things have to happen next.' },
  {
    from: 7.0,
    to: 12.0,
    text: 'None of them belongs on the request path, so you take them off it.',
  },
  {
    from: 12.0,
    to: 16.4,
    text: 'And the tools for that split into two families that differ in one way.',
  },
  {
    from: 16.4,
    to: 22.0,
    text: 'A queue carries work. One consumer claims each message and acknowledges it.',
  },
  {
    from: 22.0,
    to: 28.0,
    text: 'Acknowledged means gone. The queue is shorter, and nobody can read that message again.',
  },
  {
    from: 28.0,
    to: 34.0,
    text: 'Add a second consumer and the two divide the work between them.',
  },
  {
    from: 34.0,
    to: 40.0,
    text: 'A stream is a log. Reading removes nothing; it advances an offset.',
  },
  {
    from: 40.0,
    to: 46.0,
    text: 'So every reader sees every record, and each keeps its own position.',
  },
  {
    from: 46.0,
    to: 52.0,
    text: 'Which means a reader can set its offset back and read last week again.',
  },
  {
    from: 52.0,
    to: 56.4,
    text: 'That is retention: the log keeps records for a window you choose.',
  },
  {
    from: 56.4,
    to: 62.0,
    text: 'So choose by the question. Who does this job, or who wants to know?',
  },
  { from: 62.0, to: 68.0, text: 'Work that one worker must do, once, is a queue.' },
  {
    from: 68.0,
    to: 72.5,
    text: 'A fact that several teams want, now and later, is a stream.',
  },
  {
    from: 72.5,
    to: 76.4,
    text: 'Adding a consumer to a queue divides the work. Adding a reader to a stream adds a reader.',
  },
  { from: 76.4, to: 83.0, text: 'Ask it of every topic you are about to create.' },
];

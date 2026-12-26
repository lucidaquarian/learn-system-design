import type { Cue } from '../../lib/narration';

/** Timed captions for the Batch and Stream Processing video. Seconds, in
 *  order, non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.4,
    text: 'Count the orders placed in each hour, by region. Two implementations.',
  },
  {
    from: 8.4,
    to: 14.4,
    text: 'One reads yesterday’s files at two in the morning and finishes.',
  },
  { from: 14.4, to: 20.4, text: 'The other keeps a running count and never finishes.' },
  {
    from: 20.4,
    to: 26.4,
    text: 'The difference is that the batch job knows its input is complete.',
  },
  {
    from: 26.4,
    to: 33.4,
    text: 'So a crash is a rerun, and fixing a bug fixes yesterday as well as tomorrow.',
  },
  {
    from: 33.4,
    to: 40.4,
    text: 'A stream has no end, so the question has to be redefined: as far as I can tell so far.',
  },
  { from: 40.4, to: 46.4, text: 'The order was placed at 13:58. Your system saw it at 14:06.' },
  {
    from: 46.4,
    to: 52.4,
    text: 'Group by the second clock and the answer depends on your own infrastructure.',
  },
  {
    from: 52.4,
    to: 58.4,
    text: 'Replay the day through a rebuilt consumer and every record lands in one bucket.',
  },
  {
    from: 58.4,
    to: 65.4,
    text: 'So group by event time — and then a window can receive a record after it has closed.',
  },
  {
    from: 65.4,
    to: 72.4,
    text: 'A watermark says: I have seen everything up to here. Close the window and emit.',
  },
  {
    from: 72.4,
    to: 79.4,
    text: 'Wait a short time and more records are late. Wait a long time and every answer is.',
  },
  {
    from: 79.4,
    to: 85.4,
    text: 'There is no setting that is both, so choose when to stop waiting and be wrong.',
  },
  {
    from: 85.4,
    to: 92.4,
    text: 'And reach for batch unless somebody acts on the answer within minutes.',
  },
  {
    from: 92.4,
    to: 98.6,
    text: 'Best of all: compute both from the same events, and let the slower answer win.',
  },
];

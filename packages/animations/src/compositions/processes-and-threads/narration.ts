import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the Processes, Threads, and Why Concurrency Is Hard video.
 * Seconds, in order, non-overlapping. The scene boundaries in index.tsx are
 * keyed to these.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.5,
    text: 'Your service is refusing connections. You check the processor. Three per cent.',
  },
  {
    from: 7.5,
    to: 13.5,
    text: 'The machine is nearly idle and cannot serve anybody. A bigger machine will not help.',
  },
  {
    from: 13.5,
    to: 19.0,
    text: 'Start at the bottom. A process is one running copy of a program, with private memory.',
  },
  {
    from: 19.0,
    to: 25.0,
    text: 'Another process cannot reach into it. That is enforced by hardware, not by politeness.',
  },
  {
    from: 25.0,
    to: 32.0,
    text: "Threads live inside a process, and every thread shares that process's memory.",
  },
  {
    from: 32.0,
    to: 38.0,
    text: 'Which is the whole point, and also the whole problem. Take one counter.',
  },
  {
    from: 38.0,
    to: 44.0,
    text: 'Adding one is really three steps: read the value, add one, write it back.',
  },
  {
    from: 44.0,
    to: 51.5,
    text: 'Two threads interleave. Two increments go in, one comes out, and nothing crashes.',
  },
  {
    from: 51.5,
    to: 57.5,
    text: 'Concurrency is several tasks in progress. Parallelism is several tasks running this instant.',
  },
  {
    from: 57.5,
    to: 64.0,
    text: 'One core can be endlessly concurrent and never parallel. More cores help you compute.',
  },
  {
    from: 64.0,
    to: 69.5,
    text: 'They do not help you wait. And waiting is most of what a server does.',
  },
  {
    from: 69.5,
    to: 76.0,
    text: 'A blocking call parks its thread until the answer comes. No processor time, but the slot is taken.',
  },
  {
    from: 76.0,
    to: 83.0,
    text: 'Sixteen workers, all parked on a slow database. Request seventeen waits in the queue.',
  },
  { from: 83.0, to: 88.5, text: 'The service ran out of workers, not out of computing power.' },
  {
    from: 88.5,
    to: 95.0,
    text: 'Every worker count and pool size is a ceiling on work in flight — and behind it, a queue.',
  },
];

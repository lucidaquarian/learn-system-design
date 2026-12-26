import type { Cue } from '../../lib/narration';

/** Timed captions for the Design a Distributed Job Scheduler video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  { from: 2.4, to: 7.5, text: 'Three kinds of job, and they are not variations on one thing.' },
  {
    from: 7.5,
    to: 12.5,
    text: 'A recurring job is an unbounded series, so "did it run" is asked per occurrence.',
  },
  {
    from: 12.5,
    to: 18.0,
    text: 'Delay is the hard one. No process lives thirty days, and a queue hands work straight out.',
  },
  {
    from: 18.0,
    to: 23.5,
    text: 'So it lives in storage indexed by due time, and every instance reads that index.',
  },
  {
    from: 23.5,
    to: 29.0,
    text: 'Partition the index and give each instance its own shards. They never see the same row.',
  },
  {
    from: 29.0,
    to: 34.0,
    text: 'Keep the next minute in a timer wheel, so what is due now is an array lookup.',
  },
  {
    from: 34.0,
    to: 38.0,
    text: 'And jitter when a job is created, or everything fires at minute zero.',
  },
  { from: 38.0, to: 44.0, text: 'Dispatch is a queue: one worker claims each job, and it is gone.' },
  {
    from: 44.0,
    to: 49.0,
    text: 'The record of what fired is a log, read independently by everyone who needs it.',
  },
  {
    from: 49.0,
    to: 54.0,
    text: 'Billing, the run history, and the alert for a job that has not succeeded in days.',
  },
  {
    from: 54.0,
    to: 60.0,
    text: 'A worker takes a job, runs it, and dies before reporting. Now what happened?',
  },
  {
    from: 60.0,
    to: 66.0,
    text: 'Nothing distinguishes "ran and died" from "died first", so exactly-once is not on offer.',
  },
  {
    from: 66.0,
    to: 72.0,
    text: 'A lease bounds how long the duplicate takes to appear. It does not prevent it.',
  },
  {
    from: 72.0,
    to: 78.0,
    text: 'The occurrence key does: job id and scheduled time, so the second run is a no-op.',
  },
  {
    from: 78.0,
    to: 84.0,
    text: 'One pool, forty thousand tenants, and one of them enqueues four hundred thousand jobs.',
  },
  {
    from: 84.0,
    to: 90.0,
    text: 'A single queue hands the whole pool to that tenant until they are finished.',
  },
  {
    from: 90.0,
    to: 96.0,
    text: 'Per-tenant queues share it out, and a concurrency cap is what protects latency.',
  },
  {
    from: 96.0,
    to: 103.0,
    text: 'So ask what happens when a job runs twice, and whose jobs are late when the pool is full.',
  },
];

import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the leases and fencing video. Seconds, in order,
 * non-overlapping. The scene timings in index.tsx are keyed to these.
 */
export const cues: Cue[] = [
  { from: 2.4, to: 8.0, text: 'A lock with no expiry is a lock a dead process keeps forever.' },
  { from: 8.0, to: 14.0, text: 'So give it one. A lease is a lock that expires on its own.' },
  {
    from: 14.0,
    to: 20.0,
    text: 'Now the failure gets subtler. Node A takes a ten-second lease.',
  },
  {
    from: 20.0,
    to: 26.0,
    text: 'At second seven the process stops dead: garbage collection, or the hypervisor.',
  },
  { from: 26.0, to: 32.0, text: 'At ten the lease expires. Node B takes it and starts work.' },
  { from: 32.0, to: 38.0, text: 'At thirteen A resumes, with no idea that any time passed.' },
  {
    from: 38.0,
    to: 44.0,
    text: 'It finishes its critical section and writes. Two writers, one resource.',
  },
  {
    from: 44.0,
    to: 50.0,
    text: 'A longer lease does not fix this. It makes the window rarer and the outages longer.',
  },
  { from: 50.0, to: 57.0, text: 'Fencing: every lease carries a number that only goes up.' },
  {
    from: 57.0,
    to: 63.5,
    text: 'A holds thirty-three, B holds thirty-four, and the resource remembers the highest.',
  },
  {
    from: 63.5,
    to: 70.0,
    text: 'A\u2019s late write arrives carrying thirty-three, and the resource refuses it.',
  },
  {
    from: 70.0,
    to: 76.0,
    text: 'The check has to be at the resource. A lock service alone cannot do it.',
  },
  {
    from: 76.0,
    to: 83.0,
    text: 'Split-brain is the same shape: two nodes each believing that it leads.',
  },
  {
    from: 83.0,
    to: 89.5,
    text: 'Two families of answer. A quorum, so a minority cannot act. Or fencing, so its writes bounce.',
  },
  {
    from: 89.5,
    to: 96.0,
    text: 'Ask who rejects the stale write, and what happens if the answer is nobody.',
  },
];

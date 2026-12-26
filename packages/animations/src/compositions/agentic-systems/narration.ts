import type { Cue } from '../../lib/narration';

/** Timed captions for the Tool Use, Long-Running State, and Human in the Loop
 *  video. Seconds, in order, non-overlapping. The scene timings in index.tsx
 *  are keyed to these, so changing a cue means checking the scene it belongs
 *  to. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.5, text: 'Everything so far has been one request and one response.' },
  { from: 8.5, to: 15.0, text: 'An agent is a loop: propose a tool call, run it, feed the result back.' },
  { from: 15.0, to: 22.0, text: 'One task takes four seconds. Another takes six minutes.' },
  { from: 22.0, to: 28.5, text: 'So the request is not the unit of work. The run is.' },
  { from: 28.5, to: 35.0, text: 'Bound it three ways, because three different things go wrong.' },
  {
    from: 35.0,
    to: 41.5,
    text: 'Steps catch ping-ponging. Tokens catch a transcript that keeps growing.',
  },
  { from: 41.5, to: 48.0, text: 'A deadline catches the tool that is slow rather than wrong.' },
  { from: 48.0, to: 54.5, text: 'The state is the transcript, and it is saved after every step.' },
  { from: 54.5, to: 61.0, text: 'Because resume is the normal case once a run lasts minutes.' },
  { from: 61.0, to: 67.0, text: 'And a tool call is a side effect. Twice means two refunds.' },
  {
    from: 67.0,
    to: 73.5,
    text: 'The run id and the step index are the idempotency key you already have.',
  },
  { from: 73.5, to: 80.0, text: 'Unwinding is the saga problem, except the model chose the order.' },
  { from: 80.0, to: 86.0, text: 'Waiting for a person is a state, not an error.' },
  { from: 86.0, to: 92.0, text: 'Persisted, resumable, owned, and with its own timeout.' },
  {
    from: 92.0,
    to: 98.5,
    text: 'What bounds it, what survives a restart, what can safely happen twice.',
  },
];

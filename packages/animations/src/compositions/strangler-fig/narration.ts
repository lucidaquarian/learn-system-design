import type { Cue } from '../../lib/narration';

/** Timed captions for the The Strangler Fig Migration video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Eleven years old, forty thousand paying customers, and it cannot be switched off for an evening.',
  },
  {
    from: 8.0,
    to: 14.0,
    text: 'So put a facade in front of it that owns one decision: for this request, old or new.',
  },
  {
    from: 14.0,
    to: 20.4,
    text: 'Callers keep the address they already have. Behind it, one capability moves at a time.',
  },
  {
    from: 20.4,
    to: 26.0,
    text: 'The routing rule is configuration, so putting a capability back takes seconds, not a deploy.',
  },
  {
    from: 26.0,
    to: 30.4,
    text: 'And the facade decides nothing else. Anything it decides is a third system.',
  },
  {
    from: 30.4,
    to: 36.4,
    text: 'The instinct is to move the easiest slice first: low traffic, read-only, no interesting data.',
  },
  {
    from: 36.4,
    to: 42.0,
    text: 'It migrates in a week and proves nothing about the first slice that writes.',
  },
  {
    from: 42.0,
    to: 46.4,
    text: 'Move the smallest slice that touches the riskiest unknown instead.',
  },
  {
    from: 46.4,
    to: 52.0,
    text: 'While a slice is live, some of the facts it needs still sit in the old system.',
  },
  {
    from: 52.0,
    to: 58.0,
    text: 'Read that database directly, keep a copy fed from it, or invert and let the old system call you.',
  },
  {
    from: 58.0,
    to: 64.4,
    text: 'If one transaction has to span both to hold an invariant, the boundary is in the wrong place.',
  },
  {
    from: 64.4,
    to: 70.4,
    text: 'Traffic share flatters you: three endpoints out of ninety are most of the requests.',
  },
  {
    from: 70.4,
    to: 76.0,
    text: 'Capability retired is the real number, and it is the one that stops moving.',
  },
  {
    from: 76.0,
    to: 82.4,
    text: 'Two quarters flat, new features landing in the old system, and logic appearing in the facade.',
  },
  {
    from: 82.4,
    to: 89.6,
    text: 'So the first question is not which slice goes first. It is who owns the decommission date.',
  },
];

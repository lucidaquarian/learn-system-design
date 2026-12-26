import type { Cue } from '../../lib/narration';

/** Timed captions for the Conway's Law in Practice video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Conway\u2019s observation is about who actually talks to whom, not about the org chart.',
  },
  {
    from: 8.0,
    to: 14.0,
    text: 'Three teams, one system, and one call on the request path crossing a gap nobody maintains.',
  },
  {
    from: 14.0,
    to: 19.6,
    text: 'The error contract is unwritten, so the caller retries everything, or retries nothing.',
  },
  {
    from: 19.6,
    to: 25.6,
    text: 'The timeout is a round number, because nobody has the callee\u2019s latency distribution.',
  },
  {
    from: 25.6,
    to: 32.4,
    text: 'And nobody owns the objective for the path, so both teams sit inside budget while users do not.',
  },
  {
    from: 32.4,
    to: 38.4,
    text: 'The correspondence runs both ways, so a system is readable as evidence about its organisation.',
  },
  {
    from: 38.4,
    to: 44.0,
    text: 'A mapper between two services that model the same noun is a negotiation that never happened.',
  },
  {
    from: 44.0,
    to: 50.4,
    text: 'Two API styles mean no forum. A component everyone touches and nobody owns is the loudest tell.',
  },
  {
    from: 50.4,
    to: 56.4,
    text: 'The inverse manoeuvre picks the architecture first, then arranges the teams to match it.',
  },
  {
    from: 56.4,
    to: 62.0,
    text: 'It needs a decided target, and the pager, the pipeline and the repository must move with the people.',
  },
  {
    from: 62.0,
    to: 66.4,
    text: 'The price is a quarter of everyone\u2019s pace, about once a year.',
  },
  {
    from: 66.4,
    to: 72.4,
    text: 'Usually you cannot reorganise at all, and five moves are left.',
  },
  {
    from: 72.4,
    to: 78.0,
    text: 'Give the unowned thing an owner. Replace the missing conversation with a versioned contract.',
  },
  {
    from: 78.0,
    to: 84.4,
    text: 'Own the mapping, build the one communication path you need, and price the gap in incidents.',
  },
  {
    from: 84.4,
    to: 91.6,
    text: 'So ask which boundary needs two teams talking weekly, and whether those two teams talk weekly.',
  },
];

import type { Cue } from '../../lib/narration';

/** Timed captions for the DNS: How Names Become Addresses video. Seconds, in
 *  order, non-overlapping. The scene timings in index.tsx are keyed to these,
 *  so changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  { from: 2.4, to: 7.5, text: 'Your machine asks one question. The resolver asks three more.' },
  {
    from: 7.5,
    to: 13.0,
    text: 'First a root server: who serves dot com? What comes back is a referral, not an address.',
  },
  {
    from: 13.0,
    to: 18.5,
    text: 'Then the dot com servers: who serves example dot com? Another referral.',
  },
  {
    from: 18.5,
    to: 24.5,
    text: 'Only the authoritative server returns the address. Three round trips, none of them near you.',
  },
  {
    from: 24.5,
    to: 30.5,
    text: 'So every answer is cached, and every answer carries a time to live.',
  },
  {
    from: 30.5,
    to: 36.5,
    text: 'The resolver keeps it. The operating system keeps it. The browser keeps it.',
  },
  {
    from: 36.5,
    to: 43.0,
    text: 'Edit the record and nothing moves until the last cache lets go of the old one.',
  },
  {
    from: 43.0,
    to: 49.0,
    text: 'So you lower the time to live before the change, at least one old TTL ahead.',
  },
  {
    from: 49.0,
    to: 55.0,
    text: 'Because the question comes back, the answer can change. That makes DNS a routing tool.',
  },
  {
    from: 55.0,
    to: 61.5,
    text: 'Health checks stop handing out a dead site. Geography sends a user to the nearest entry point.',
  },
  {
    from: 61.5,
    to: 68.0,
    text: 'But you never fail over faster than your cached answers expire. The TTL is the floor.',
  },
  {
    from: 68.0,
    to: 74.0,
    text: 'And the resolver asking is not always near the user who asked it.',
  },
  {
    from: 74.0,
    to: 80.5,
    text: 'Diagrams show clients, balancers, services and databases. They rarely show DNS.',
  },
  {
    from: 80.5,
    to: 87.0,
    text: 'If nobody can answer for your name, every healthy box behind it is unreachable.',
  },
  {
    from: 87.0,
    to: 93.0,
    text: 'Ask it of every system you draw: who answers for this name?',
  },
];

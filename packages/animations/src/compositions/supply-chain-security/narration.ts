import type { Cue } from '../../lib/narration';

/** Timed captions for the Dependencies, Signing, and Provenance video. Seconds, in
 *  order, non-overlapping. Total run time must land between 45 and 120 seconds.
 *
 *  Scene boundaries in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 9.0,
    text: 'Install one web framework and four hundred packages arrive with it.',
  },
  {
    from: 9.0,
    to: 15.5,
    text: 'All of it runs with your privileges, in your process, on your production hosts.',
  },
  {
    from: 15.5,
    to: 22.0,
    text: 'Nobody reviewed it. Nobody could. That is the supply chain.',
  },
  {
    from: 22.0,
    to: 28.5,
    text: 'The risk is not at the top. A package with millions of downloads is well watched.',
  },
  {
    from: 28.5,
    to: 35.0,
    text: 'Four levels down sits a utility maintained by one person who lost interest in 2021.',
  },
  {
    from: 35.0,
    to: 41.5,
    text: 'So the first control is knowing exactly what you install: a lockfile, with a hash each.',
  },
  {
    from: 41.5,
    to: 48.0,
    text: 'Without one, two builds a week apart contain different code and nobody can say which shipped.',
  },
  {
    from: 48.0,
    to: 54.5,
    text: 'A bill of materials is the parts list for a build. Your tooling writes one in a single command.',
  },
  {
    from: 54.5,
    to: 61.0,
    text: 'That is the easy half. The hard half is being able to ask it a question.',
  },
  {
    from: 61.0,
    to: 67.5,
    text: 'One per artifact, keyed by image digest, joined to a record of what is actually running.',
  },
  {
    from: 67.5,
    to: 74.0,
    text: 'Signing addresses a different attack: not a bad dependency, but a substituted artifact.',
  },
  {
    from: 74.0,
    to: 80.5,
    text: 'A signature proves who published it, and a compromised publisher signs perfectly.',
  },
  {
    from: 80.5,
    to: 87.0,
    text: 'Provenance says which commit, which builder and which parameters produced this digest.',
  },
  {
    from: 87.0,
    to: 93.5,
    text: 'And none of it counts until something refuses to deploy an artifact that fails the check.',
  },
  {
    from: 93.5,
    to: 100.0,
    text: 'Then the disclosure arrives. Do we use it, where, and in what version.',
  },
  {
    from: 100.0,
    to: 106.5,
    text: 'With the plumbing in place that is a query. Without it, two hours of archaeology.',
  },
  {
    from: 106.5,
    to: 113.0,
    text: 'Sort by reachable, not merely present, or every finding is urgent and none of them are.',
  },
  {
    from: 113.0,
    to: 119.0,
    text: 'Assume one of the four hundred will be hostile, and limit what it can reach when it is.',
  },
];

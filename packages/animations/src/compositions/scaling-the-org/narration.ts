import type { Cue } from '../../lib/narration';

/** Timed captions for the Scaling Engineering Orgs Alongside Systems video.
 *  Seconds, in order, non-overlapping. The scene timings in index.tsx are
 *  keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.4,
    text: 'Ten engineers have forty-five possible pairs. Forty have seven hundred and eighty.',
  },
  {
    from: 8.4,
    to: 14.4,
    text: 'Headcount doubles and the pairs roughly quadruple. Coordination grows on the square.',
  },
  {
    from: 14.4,
    to: 20.4,
    text: 'So past a certain size most pairs must not need to talk at all.',
  },
  {
    from: 20.4,
    to: 26.4,
    text: 'Which means choosing the ones that do \u2014 and those are where your interfaces end up.',
  },
  {
    from: 26.4,
    to: 32.4,
    text: 'Four kinds of team, and the point of the taxonomy is that each implies a different interface.',
  },
  {
    from: 32.4,
    to: 38.4,
    text: 'Stream-aligned owns a slice end to end. Platform and complicated subsystem are consumed as a service.',
  },
  {
    from: 38.4,
    to: 44.4,
    text: 'An enabling team attaches, transfers a capability and leaves. The leaving is the definition.',
  },
  {
    from: 44.4,
    to: 50.4,
    text: 'Two stream-aligned teams collaborating for two quarters means the boundary is wrong.',
  },
  {
    from: 50.4,
    to: 56.4,
    text: 'What matters about a split is not whether, but along which axis.',
  },
  {
    from: 56.4,
    to: 62.4,
    text: 'Split by layer and every feature needs both halves, so every feature is a negotiation.',
  },
  {
    from: 62.4,
    to: 68.4,
    text: 'Split by project and the services become orphans. Split without the data and there is no boundary.',
  },
  {
    from: 68.4,
    to: 74.4,
    text: 'Centralise the interfaces between teams. Decentralise everything inside one.',
  },
  {
    from: 74.4,
    to: 80.4,
    text: 'Thirty engineers lose the free shared database. A hundred lose free knowledge transfer.',
  },
  {
    from: 80.4,
    to: 86.4,
    text: 'Each step removes something that used to be free, and the work is to make it explicit.',
  },
  {
    from: 86.4,
    to: 93.6,
    text: 'So list the pairs of teams that must talk weekly. If that list outgrows the org, hire nothing.',
  },
];

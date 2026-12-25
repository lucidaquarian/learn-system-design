import type { Cue } from '../../lib/narration';

/** Timed captions for the Graceful Degradation and Load Shedding video.
 *  Seconds, in order, non-overlapping; the scenes key to these. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.0, text: 'Four times peak. The site is up, in the sense that it is returning responses.' },
  { from: 8.0, to: 14.0, text: 'Carts take eighteen seconds and nobody can complete an order.' },
  { from: 14.0, to: 20.4, text: 'The carousel is rendering perfectly on every page.' },
  { from: 20.4, to: 26.0, text: 'The system is not choosing what to drop. It is dividing.' },
  { from: 26.0, to: 32.0, text: 'So write the list down first: every feature, ranked, and what it looks like switched off.' },
  { from: 32.0, to: 38.0, text: 'Each one needs a mechanism an operator can actually pull.' },
  { from: 38.0, to: 44.4, text: 'And an owner outside engineering who agreed that losing it is acceptable.' },
  { from: 44.4, to: 50.0, text: 'A request queued, dispatched, given a connection and abandoned at a timeout' },
  { from: 50.0, to: 56.0, text: 'has cost almost as much as a success, and produced nothing.' },
  { from: 56.0, to: 62.4, text: 'Refuse at the edge instead. One millisecond, not two seconds.' },
  { from: 62.4, to: 68.0, text: 'Then choose whom. A class carried from the edge: critical, standard, bulk.' },
  { from: 68.0, to: 74.0, text: 'Shed from the bottom, and reserve an allowance for health checks and retries.' },
  { from: 74.0, to: 80.4, text: 'A service that sheds its own health checks is removed from rotation.' },
  { from: 80.4, to: 86.0, text: 'And rejection is the blunt instrument. A cheaper answer is usually available.' },
  { from: 86.0, to: 92.0, text: 'A generic list instead of a personal one. A stale value instead of an error.' },
  { from: 92.0, to: 98.4, text: 'Or every user gets a slightly worse product, instead of a few getting nothing.' },
  { from: 98.4, to: 104.0, text: 'A degraded system looks better on a dashboard than it did an hour ago.' },
  { from: 104.0, to: 110.0, text: 'Latency is down, because the expensive work is not happening.' },
  { from: 110.0, to: 117.0, text: 'Name the metric after the feature, and give every manual switch an expiry.' },
];

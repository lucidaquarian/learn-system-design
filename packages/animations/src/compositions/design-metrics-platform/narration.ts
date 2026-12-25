import type { Cue } from '../../lib/narration';

/** Timed captions for the Design a Metrics and Analytics Platform video.
 *  Seconds, in order, non-overlapping. Scene timings in index.tsx match. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Twelve thousand hosts, four hundred metrics each, one sample every ten seconds.',
  },
  { from: 8.0, to: 13.0, text: 'Four hundred and eighty thousand points a second. Forty-one billion a day.' },
  { from: 13.0, to: 18.0, text: 'At sixteen bytes a point, that is two hundred and forty terabytes a year.' },
  { from: 18.0, to: 24.0, text: 'A general-purpose table resists this workload at every point.' },
  { from: 24.0, to: 30.0, text: 'Group by series, store the columns apart, delta the timestamps, XOR the values.' },
  {
    from: 30.0,
    to: 36.0,
    text: 'Sixteen bytes becomes one and a half, and that is the entry fee, not the answer.',
  },
  { from: 36.0, to: 42.0, text: 'Nobody looks at ten-second resolution from eight months ago.' },
  { from: 42.0, to: 47.0, text: 'Three tiers hold thirteen months for the price of nine days of raw data.' },
  {
    from: 47.0,
    to: 52.0,
    text: 'But percentiles do not average and distinct counts do not add. Store a sketch.',
  },
  { from: 52.0, to: 58.0, text: 'Volume is a budget. Cardinality is an outage.' },
  {
    from: 58.0,
    to: 64.0,
    text: 'Hosts times endpoints times statuses is thirty-eight million series, before any new label.',
  },
  { from: 64.0, to: 70.0, text: 'Add a user id, and the cardinality of that metric becomes the number of users.' },
  { from: 70.0, to: 76.0, text: 'A thirty-day chart spans two tiers, so align it to one grid and say which.' },
  {
    from: 76.0,
    to: 84.0,
    text: 'A graph that silently changes resolution is how people invent a change in behaviour.',
  },
  { from: 84.0, to: 90.0, text: 'A metric says checkout got slower. It cannot say where the time went.' },
  { from: 90.0, to: 96.0, text: 'A trace can, and the exemplar is the link: a trace id on a latency bucket.' },
  {
    from: 96.0,
    to: 103.0,
    text: 'Ask what the cardinality limit is, and what resolution the chart is really showing.',
  },
];

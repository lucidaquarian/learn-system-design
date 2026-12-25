import type { Cue } from '../../lib/narration';

/** Timed captions for the Replace a Cache Layer Under Load video. Seconds, in
 *  order, non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'A hundred and eighty thousand reads a second, in front of an origin that can serve nine thousand.',
  },
  {
    from: 8.0,
    to: 14.0,
    text: 'At a 97.4% hit rate, 4,700 of those reach the origin. That is the whole brief.',
  },
  {
    from: 14.0,
    to: 20.0,
    text: 'A cold cache would present twenty times the origin\u2019s capacity. Ninety per cent would double its load.',
  },
  {
    from: 20.0,
    to: 26.4,
    text: 'So the payload of this migration is a hit rate, and a hit rate cannot be copied.',
  },
  {
    from: 26.4,
    to: 32.0,
    text: 'It is rebuilt by replaying live reads into the new layer and filling from the origin on a miss.',
  },
  {
    from: 32.0,
    to: 38.0,
    text: 'Every fill is an origin request that would not otherwise exist, so the rate has a ceiling.',
  },
  {
    from: 38.0,
    to: 44.0,
    text: 'Nine thousand of capacity, minus 4,700 of real misses, leaves a fill budget near three thousand.',
  },
  {
    from: 44.0,
    to: 50.4,
    text: 'Twelve million keys at that rate is warm in about an hour. The origin sets the schedule.',
  },
  {
    from: 50.4,
    to: 56.0,
    text: 'Now the shift. The instinct is to send a percentage of requests to the new layer.',
  },
  {
    from: 56.0,
    to: 62.0,
    text: 'That splits every key across both, so both hit rates fall and the misses land on one origin.',
  },
  {
    from: 62.0,
    to: 68.0,
    text: 'Shift by key space instead. Each key has one home, and both layers stay warm for what they own.',
  },
  {
    from: 68.0,
    to: 72.4,
    text: 'One per cent, five, twenty-five, fifty, a hundred \u2014 with one value to revert each step.',
  },
  {
    from: 72.4,
    to: 78.0,
    text: 'The team doing the work is not the team that suffers if it goes wrong.',
  },
  {
    from: 78.0,
    to: 86.4,
    text: 'So both are on the call, one named owner may roll back alone, and every handover is read aloud.',
  },
  {
    from: 86.4,
    to: 93.6,
    text: 'So: what is the origin\u2019s spare capacity, and who may press rollback without asking?',
  },
];

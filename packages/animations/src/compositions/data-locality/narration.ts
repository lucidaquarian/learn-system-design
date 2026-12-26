import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the Data Locality and Cross-Region Consistency video.
 * Seconds, in order, non-overlapping. Scene boundaries are keyed to these.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.6,
    text: 'Data wants to be beside its user, and in one place where any question can be asked.',
  },
  { from: 8.6, to: 14.6, text: 'You can have either. The design is deciding which queries get which.' },
  {
    from: 14.6,
    to: 20.6,
    text: 'Partition by region and every local request is fast and conflict-free.',
  },
  {
    from: 20.6,
    to: 26.6,
    text: 'And every question that spans regions becomes a fan-out and a merge.',
  },
  {
    from: 26.6,
    to: 32.6,
    text: 'Replicate everywhere and any question can be asked anywhere, locally.',
  },
  {
    from: 32.6,
    to: 38.6,
    text: 'And every write goes everywhere, and residency forbids it outright.',
  },
  {
    from: 38.6,
    to: 44.6,
    text: 'So real systems mix the two, one decision per table, written down.',
  },
  {
    from: 44.6,
    to: 50.6,
    text: 'The incidents come from something smaller: one cross-region call on every request.',
  },
  {
    from: 50.6,
    to: 56.6,
    text: 'Forty milliseconds of local work, plus 250 for one lookup in another region.',
  },
  {
    from: 56.6,
    to: 62.6,
    text: 'Four of those, added by four people over a year, is a second nobody owns.',
  },
  {
    from: 62.6,
    to: 68.6,
    text: 'Move the data if it is small and slow-changing, and read it locally.',
  },
  {
    from: 68.6,
    to: 74.6,
    text: 'Move the decision into a signed token, so the round trip happens at sign-in.',
  },
  {
    from: 74.6,
    to: 80.6,
    text: 'Or move the work off the path, and let the request end at the local write.',
  },
  {
    from: 80.6,
    to: 86.6,
    text: 'What remains genuinely global pays a round trip, and geography sets the price.',
  },
  {
    from: 86.6,
    to: 92.6,
    text: 'Frankfurt to Sydney is 16,000 kilometres. Light in fibre needs eighty milliseconds.',
  },
  {
    from: 92.6,
    to: 98.6,
    text: 'So state a staleness bound instead, as a number you can measure and design against.',
  },
  {
    from: 98.6,
    to: 104.6,
    text: 'Route a user back to the region they wrote to, and they read their own writes.',
  },
  {
    from: 104.6,
    to: 110.6,
    text: 'Then the global index: replicate it, and every region absorbs every region\u2019s writes.',
  },
  {
    from: 110.6,
    to: 116.6,
    text: 'So ask which region answers each query, and what staleness you are promising.',
  },
];

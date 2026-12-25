import type { Cue } from '../../lib/narration';

/** Timed captions for the API and Schema Versioning video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.4,
    text: 'A change breaks if a caller written last year, and not touched since, stops working.',
  },
  {
    from: 8.4,
    to: 14.4,
    text: 'Loosening what you accept is safe. Tightening it is not, and the same goes in reverse for what you return.',
  },
  {
    from: 14.4,
    to: 20.4,
    text: 'A new enum value is additive on paper, and breaks every caller whose switch has no default.',
  },
  {
    from: 20.4,
    to: 26.4,
    text: 'And the same field with a new meaning breaks everyone, with no technical signal at all.',
  },
  {
    from: 26.4,
    to: 32.4,
    text: 'A version in the URL is visible and easy to route, and tends to version everything at once.',
  },
  {
    from: 32.4,
    to: 38.4,
    text: 'A version in a header can be per endpoint, and is harder to see in a log or a cache key.',
  },
  {
    from: 38.4,
    to: 45.4,
    text: 'Or no version: only compatible changes, so no caller ever has to migrate, and nothing can be taken back.',
  },
  {
    from: 45.4,
    to: 51.4,
    text: 'Most changes need no version. Add the new field beside the old one and populate both.',
  },
  {
    from: 51.4,
    to: 57.4,
    text: 'Move readers across at their own pace, and backfill so old records answer correctly too.',
  },
  {
    from: 57.4,
    to: 62.4,
    text: 'Then contract: remove the old field once nothing reads it.',
  },
  {
    from: 62.4,
    to: 66.4,
    text: 'For a request field you can count who still sends it. For a response field you cannot.',
  },
  {
    from: 66.4,
    to: 72.4,
    text: 'So keep the versions at the edge: one internal model, and a pair of translations each.',
  },
  {
    from: 72.4,
    to: 78.4,
    text: 'Dropping a version is then deleting two functions, rather than hunting for every branch.',
  },
  {
    from: 78.4,
    to: 84.0,
    text: 'None of which works unless you can say who is calling, on what version, and how often.',
  },
  {
    from: 84.0,
    to: 87.4,
    text: 'A week of data makes the quarterly job invisible until it breaks at quarter end.',
  },
  {
    from: 87.4,
    to: 93.6,
    text: 'So: if you removed a response field tomorrow, could you name who would notice?',
  },
];

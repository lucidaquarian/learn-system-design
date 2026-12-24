import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the Adding a Cache video. Seconds, in order,
 * non-overlapping. The scene timings in index.tsx are keyed to these.
 *
 * Third of four: the cache lands in the gap the previous two videos left
 * between the app instance and the database.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.5,
    text: 'Measure first. A cache you cannot compare against anything is a feeling, not a result.',
  },
  {
    from: 7.5,
    to: 13.0,
    text: 'Five hundred redirects a second. Median nine milliseconds, ninety-ninth percentile thirty-four.',
  },
  {
    from: 13.0,
    to: 18.0,
    text: 'And five hundred queries a second, nearly all asking for the same few links.',
  },
  {
    from: 18.0,
    to: 23.5,
    text: 'So put a small in-memory store in front, and use it cache-aside.',
  },
  { from: 23.5, to: 29.0, text: 'Look in the cache. Nothing there: a miss.' },
  {
    from: 29.0,
    to: 34.5,
    text: 'Fetch from the database, which is still the only source of truth.',
  },
  {
    from: 34.5,
    to: 40.0,
    text: 'Store it with an expiry. The next reader gets a hit and never touches the database.',
  },
  {
    from: 40.0,
    to: 46.0,
    text: 'The number that decides everything is the hit rate: hits over hits plus misses.',
  },
  {
    from: 46.0,
    to: 52.0,
    text: 'Ninety-six percent. The database now sees twenty queries a second instead of five hundred.',
  },
  { from: 52.0, to: 58.0, text: 'The median halved. The ninety-ninth percentile barely moved.' },
  {
    from: 58.0,
    to: 64.5,
    text: 'Because the slowest request in a hundred is one of the four in a hundred that missed.',
  },
  {
    from: 64.5,
    to: 70.5,
    text: 'A cache moves the typical request a long way and the tail almost not at all.',
  },
  { from: 70.5, to: 76.5, text: 'And you now hold two copies of one fact.' },
  {
    from: 76.5,
    to: 82.5,
    text: 'Edit the link, and the cache keeps serving the old destination until it expires.',
  },
  {
    from: 82.5,
    to: 88.5,
    text: 'An expiry bounds how wrong you can be. Deleting the key on write closes most of the window.',
  },
  {
    from: 88.5,
    to: 94.5,
    text: 'Twice as fast, and no idea where the limits are. Next, we go and find them.',
  },
];

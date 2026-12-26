import type { Cue } from '../../lib/narration';

/** Timed captions for the Cascading Failures video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Two hundred request threads, shared by every endpoint, because pooling is what makes two hundred enough.',
  },
  {
    from: 8.0,
    to: 13.6,
    text: 'A dependency that fails is the easy case. It returns in a millisecond and the fallback takes over.',
  },
  {
    from: 13.6,
    to: 19.6,
    text: 'A dependency that is merely slow returns nothing, and holds the thread for as long as it takes.',
  },
  {
    from: 19.6,
    to: 25.6,
    text: 'Ninety milliseconds becomes eight seconds. Two hundred threads divided by eight seconds is twenty-five a second.',
  },
  {
    from: 25.6,
    to: 32.4,
    text: 'So the page serves twenty-five of fourteen hundred, including everything that never called the slow one.',
  },
  {
    from: 32.4,
    to: 38.4,
    text: 'Then the callers retry, and one request becomes three while capacity is already short.',
  },
  {
    from: 38.4,
    to: 44.4,
    text: 'The waiting hides in a queue, which from outside is indistinguishable from a slow service.',
  },
  {
    from: 44.4,
    to: 50.4,
    text: 'An unbounded queue is the worst of both: it absorbs the overload instead of reporting it.',
  },
  {
    from: 50.4,
    to: 56.4,
    text: 'Three defences, and each answers a different question, so having one of them proves nothing.',
  },
  {
    from: 56.4,
    to: 62.4,
    text: 'Should I call this at all? The breaker stops calling, which gives the dependency room as well.',
  },
  {
    from: 62.4,
    to: 68.4,
    text: 'How much of my capacity may this take? A bulkhead caps it at thirty threads out of two hundred.',
  },
  {
    from: 68.4,
    to: 72.4,
    text: 'Should this request be admitted at all? Shedding refuses four in five, in a millisecond each.',
  },
  {
    from: 72.4,
    to: 78.4,
    text: 'Now the part nobody prepares for. The slow dependency is healthy again eleven minutes in.',
  },
  {
    from: 78.4,
    to: 83.4,
    text: 'And the product page still serves nothing, because the bad state is now feeding itself.',
  },
  {
    from: 83.4,
    to: 88.4,
    text: 'It is left by taking load away or throwing the backlog out. Rarely by adding capacity.',
  },
  {
    from: 88.4,
    to: 95.6,
    text: 'So ask which bounded resource every request shares, and what happens when it is slow rather than down.',
  },
];

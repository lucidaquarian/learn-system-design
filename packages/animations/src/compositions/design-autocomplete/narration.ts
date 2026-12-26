import type { Cue } from '../../lib/narration';

/** Timed captions for the Design Search Autocomplete video. Seconds, in order,
 *  non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.5,
    text: 'A suggestion that arrives after the next keystroke is worse than useless.',
  },
  {
    from: 8.5,
    to: 15,
    text: 'A fast typist leaves 150 milliseconds. Target a hundred, end to end.',
  },
  {
    from: 15,
    to: 21.5,
    text: 'The network takes most of it. Twenty to forty milliseconds are left inside the server.',
  },
  {
    from: 21.5,
    to: 28,
    text: 'That forbids a database query, a cross-service call, and a model scored per request.',
  },
  {
    from: 28,
    to: 34.5,
    text: 'What it permits is one in-memory lookup against something that already holds the answer.',
  },
  {
    from: 34.5,
    to: 41,
    text: 'A trie: every node is a prefix, and walking four characters is four hops.',
  },
  {
    from: 41,
    to: 48,
    text: 'Store the ranked top five at the node itself. No subtree walk, no sorting at request time.',
  },
  {
    from: 48,
    to: 55,
    text: 'The index is never modified in place. It is built offline and swapped.',
  },
  {
    from: 55,
    to: 62,
    text: 'Build the new one beside the old, then move a pointer. Atomic, and reversible.',
  },
  {
    from: 62,
    to: 69,
    text: 'That costs two copies in memory, which is the whole price of the mechanism.',
  },
  {
    from: 69,
    to: 76,
    text: 'A separate trending overlay rebuilds every minute, because it stays small.',
  },
  {
    from: 76,
    to: 83,
    text: 'Then notice the index fits on one machine. So replicate it everywhere instead of sharding.',
  },
  {
    from: 83,
    to: 90,
    text: 'And if you must shard, not by first character: the letters are nothing like evenly used.',
  },
  {
    from: 90,
    to: 97,
    text: 'You cannot split a letter, so that hotspot cannot be fixed by adding shards.',
  },
  {
    from: 97,
    to: 103.5,
    text: 'So ask what the budget is once the network has taken its share - and what it forbids.',
  },
];

import type { Cue } from '../../lib/narration';

/** Timed captions for the CDNs and Edge Delivery video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'A user in Singapore waits a second for a page the server built in six milliseconds.',
  },
  {
    from: 8.0,
    to: 14.0,
    text: 'The round trip is two hundred and thirty milliseconds, and the page needs several of them.',
  },
  {
    from: 14.0,
    to: 20.0,
    text: 'You cannot optimise your way out of the speed of light. You can stop crossing the ocean.',
  },
  {
    from: 20.0,
    to: 26.5,
    text: 'So keep a copy in their city. Now the round trip is eight milliseconds, not two hundred and thirty.',
  },
  {
    from: 26.5,
    to: 33.0,
    text: 'But only if the copy is there. A miss pays the short hop and then the long one anyway.',
  },
  {
    from: 33.0,
    to: 39.5,
    text: 'Which is why hit rate, not presence, is the number that decides whether this was worth it.',
  },
  {
    from: 39.5,
    to: 46.0,
    text: 'The edge stores each response under a key, and by default that key is the address asked for.',
  },
  {
    from: 46.0,
    to: 52.5,
    text: 'Too coarse and one person is served the page built for another. Too fine and nothing ever matches.',
  },
  {
    from: 52.5,
    to: 59.0,
    text: 'Purging is the hard part: hundreds of locations, and you must know every key a change touched.',
  },
  {
    from: 59.0,
    to: 65.5,
    text: 'Tag responses so you can purge by meaning. Better still, version the name and never purge at all.',
  },
  {
    from: 65.5,
    to: 72.0,
    text: 'Static files are the easy yes. Public pages are a yes with a short lifetime and a refresh.',
  },
  {
    from: 72.0,
    to: 78.5,
    text: 'Personalised responses are a cache of one entry per person, which stores almost nothing useful.',
  },
  {
    from: 78.5,
    to: 85.0,
    text: 'Even then, routing through it pays: the handshake happens nearby, and the long leg is already open.',
  },
  {
    from: 85.0,
    to: 91.0,
    text: 'Ask it of anything you put behind an edge: what fraction can it actually answer?',
  },
];

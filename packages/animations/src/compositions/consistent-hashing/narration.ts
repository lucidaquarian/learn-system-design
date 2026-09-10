import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the Consistent Hashing video. Seconds, in order,
 * non-overlapping. The scene timings in index.tsx are keyed to these, so
 * changing a cue means checking the scene it belongs to.
 */
export const cues: Cue[] = [
  { from: 2.4, to: 7.0, text: 'Four cache servers. Pick one with hash of key, modulo four.' },
  { from: 7.0, to: 12.0, text: 'Now add a fifth server. The rule becomes modulo five.' },
  {
    from: 12.0,
    to: 17.5,
    text: 'Four keys in five now hash to a different server. Eighty percent of your cache is cold.',
  },
  {
    from: 17.5,
    to: 23.0,
    text: 'The problem is that the number of servers is an input to the decision.',
  },
  {
    from: 23.0,
    to: 29.0,
    text: 'So bend the hash space into a circle, and hash the servers onto it too.',
  },
  {
    from: 29.0,
    to: 35.0,
    text: 'A key belongs to the first server clockwise from its own position.',
  },
  { from: 35.0, to: 41.0, text: 'That rule never mentions how many servers there are.' },
  {
    from: 41.0,
    to: 47.5,
    text: 'When a fifth server joins, it takes the arc behind it. Nothing else moves.',
  },
  { from: 47.5, to: 53.5, text: 'One fifth of the keys move, instead of four fifths.' },
  {
    from: 53.5,
    to: 60.0,
    text: 'But four random points do not cut a circle into four equal arcs.',
  },
  {
    from: 60.0,
    to: 66.0,
    text: 'At one position each, the busiest server owns nearly two and a half times its fair share of the ring.',
  },
  { from: 66.0, to: 72.5, text: 'So give every server many positions. These are virtual nodes.' },
  {
    from: 72.5,
    to: 79.0,
    text: 'With a hundred and twenty-eight positions each, the busiest is within about fifteen percent of fair.',
  },
  {
    from: 79.0,
    to: 85.0,
    text: 'Virtual nodes even out the load. They do not change how much moves.',
  },
  { from: 85.0, to: 91.5, text: 'Ask that of every sharded system you meet.' },
];

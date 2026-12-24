import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the Deploying Your First App video. Seconds, in order,
 * non-overlapping. The scene timings in index.tsx are keyed to these, so
 * changing a cue means checking the scene it belongs to.
 *
 * First of four: this module's videos share one diagram, which gains a
 * database, then a cache, and then buckles under load.
 */
export const cues: Cue[] = [
  { from: 2.4, to: 7.0, text: 'Your app runs on your laptop. One process, holding one port.' },
  {
    from: 7.0,
    to: 12.0,
    text: 'Exactly one person can reach it. Nothing restarts it, and nobody else has a name for it.',
  },
  { from: 12.0, to: 17.5, text: 'A deploy is five things, and each one happens somewhere.' },
  {
    from: 17.5,
    to: 22.5,
    text: 'One: a build. Source becomes something runnable, with dependencies pinned.',
  },
  {
    from: 22.5,
    to: 27.5,
    text: 'Two: an artifact. One immutable package you can version, ship, and roll back to.',
  },
  {
    from: 27.5,
    to: 32.5,
    text: 'Three: a process, started and kept running by something that outlives it.',
  },
  {
    from: 32.5,
    to: 37.5,
    text: 'Four: a port, bound to an address the outside world can actually reach.',
  },
  {
    from: 37.5,
    to: 43.0,
    text: 'Five: a name, so a stranger can find you without being told one.',
  },
  {
    from: 43.0,
    to: 49.0,
    text: 'The same artifact runs in staging and in production. Only the configuration differs.',
  },
  {
    from: 49.0,
    to: 55.0,
    text: 'So configuration arrives at start-up, from outside the artifact.',
  },
  {
    from: 55.0,
    to: 61.0,
    text: 'Secrets never go in the repository. A clone is a copy, and git remembers.',
  },
  {
    from: 61.0,
    to: 67.0,
    text: 'Last, a health check: the endpoint that says whether this instance can serve.',
  },
  {
    from: 67.0,
    to: 73.0,
    text: 'An instance that stops answering stops receiving traffic.',
  },
  {
    from: 73.0,
    to: 80.0,
    text: 'One client, one name, one process. And every link you create lives inside it.',
  },
];

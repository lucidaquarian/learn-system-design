import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the Adding a Database video. Seconds, in order,
 * non-overlapping. The scene timings in index.tsx are keyed to these.
 *
 * Second of four: the diagram from `deploy-a-tiny-app` gains a database, and
 * the client and the app instance stay where they were.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.2,
    text: 'Last lesson: one instance, with every short link living inside it.',
  },
  {
    from: 7.2,
    to: 12.0,
    text: 'Deploy a fix and the links are gone. Start a second instance and it knows none of them.',
  },
  { from: 12.0, to: 17.0, text: 'One structural fact, said twice: the data is inside a process.' },
  {
    from: 17.0,
    to: 22.5,
    text: 'So move it somewhere that outlives any process, and that every instance can see.',
  },
  {
    from: 22.5,
    to: 28.0,
    text: 'Now the app is stateless, and its instances are interchangeable.',
  },
  {
    from: 28.0,
    to: 33.5,
    text: 'It finds the database with a connection string. That string holds a password, so it is a secret.',
  },
  {
    from: 33.5,
    to: 39.0,
    text: 'Opening a connection is expensive, so the app opens a few at start-up and keeps them.',
  },
  {
    from: 39.0,
    to: 44.5,
    text: 'That is the pool. A request borrows a connection, runs its query, hands it back.',
  },
  { from: 44.5, to: 50.0, text: 'When every connection is busy, the next request waits in line.' },
  {
    from: 50.0,
    to: 55.5,
    text: 'Too small, and requests queue while the database sits idle. Too large, and the database drowns.',
  },
  {
    from: 55.5,
    to: 61.0,
    text: 'And the pool is per instance. Ten instances of twenty is two hundred connections.',
  },
  {
    from: 61.0,
    to: 67.0,
    text: 'Schema changes are numbered files, applied in order and exactly once.',
  },
  {
    from: 67.0,
    to: 72.5,
    text: 'Order is the definition, so every environment converges on the same schema.',
  },
  {
    from: 72.5,
    to: 78.5,
    text: 'Now two instances write at the same instant. Both pick the same code. Both check. Both insert.',
  },
  { from: 78.5, to: 84.0, text: 'A primary key makes the database refuse the second one.' },
  {
    from: 84.0,
    to: 90.0,
    text: 'The database is the only thing they share, so it is the only thing that can arbitrate.',
  },
  {
    from: 90.0,
    to: 96.0,
    text: 'Links now survive a deploy. And every single request just got slower.',
  },
];

import type { Cue } from '../../lib/narration';

/**
 * Timed captions for Tracing a Request Through a Diagram. Seconds, in order,
 * non-overlapping. Scene 1 keys each hop's entrance to its own cue, so the
 * packet arrives exactly as the line naming that hop begins.
 */
export const cues: Cue[] = [
  { from: 2.4, to: 6.5, text: 'Walk one request through the picture, and name every hop.' },
  { from: 6.5, to: 9.5, text: 'Resolve the name into an address.' },
  { from: 9.5, to: 12.5, text: 'Open a connection and negotiate encryption.' },
  { from: 12.5, to: 15.0, text: 'The load balancer picks an instance.' },
  { from: 15.0, to: 17.5, text: 'The application runs the handler.' },
  { from: 17.5, to: 20.0, text: 'It looks in the cache.' },
  {
    from: 20.0,
    to: 24.0,
    text: 'And on a miss, it queries the database. Two of those hops were never on the diagram.',
  },
  { from: 24.0, to: 29.5, text: 'Now add them up. Reading a path is arithmetic.' },
  {
    from: 29.5,
    to: 35.0,
    text: 'Getting connected is two thirds of it, before a line of your code runs.',
  },
  { from: 35.0, to: 40.0, text: 'A cache hit drops the database hop, and a quarter of the total.' },
  { from: 40.0, to: 45.5, text: 'Every hop here is synchronous. The caller waits.' },
  { from: 45.5, to: 51.0, text: 'So latency adds: ten milliseconds a hop, sixty a request.' },
  {
    from: 51.0,
    to: 57.0,
    text: 'But availability multiplies. Six hops at 99.9 percent give a path at 99.4.',
  },
  { from: 57.0, to: 62.0, text: 'And not every path is a line. One request in, five out.' },
  {
    from: 62.0,
    to: 68.0,
    text: 'You wait for all of them, so you get the slowest one, not the average.',
  },
  {
    from: 68.0,
    to: 74.0,
    text: 'Ten calls, each slow one time in a hundred: one request in ten is slow.',
  },
  {
    from: 74.0,
    to: 80.0,
    text: 'Name the hops. Add them up. Mark what waits. Find the fans.',
  },
];

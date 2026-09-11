import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the What a Server Actually Is video. Seconds, in order,
 * non-overlapping. The scene boundaries in index.tsx are keyed to these, so
 * changing a cue means checking the scene it belongs to.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.0,
    text: 'A server is not a kind of machine. It is a program waiting to be asked something.',
  },
  {
    from: 7.0,
    to: 12.0,
    text: 'It claims an address and a port on its machine, and then it listens.',
  },
  {
    from: 12.0,
    to: 17.0,
    text: 'A connection arrives. The program accepts it, reads the request, does the work,',
  },
  {
    from: 17.0,
    to: 22.0,
    text: 'writes a response, and goes round again. That loop is the entire job.',
  },
  {
    from: 22.0,
    to: 27.5,
    text: 'Because the port identifies the program, one machine can run many servers.',
  },
  {
    from: 27.5,
    to: 33.0,
    text: 'A web app on three thousand. Postgres on 5432. Redis on 6379.',
  },
  {
    from: 33.0,
    to: 40.0,
    text: 'Start a second program on a port that is taken, and it fails: address already in use.',
  },
  { from: 40.0, to: 46.0, text: 'Now turn it around. One server can also span many machines.' },
  {
    from: 46.0,
    to: 52.0,
    text: 'One name, one load balancer, and dozens of identical copies of the same program.',
  },
  { from: 52.0, to: 58.0, text: 'From outside there is one server. From inside there are dozens.' },
  {
    from: 58.0,
    to: 64.0,
    text: 'So when someone says the server is down, ask which of these they mean.',
  },
  {
    from: 64.0,
    to: 70.0,
    text: 'The process exited. Nothing holds the port, so connections are refused at once.',
  },
  {
    from: 70.0,
    to: 76.0,
    text: 'Or it is listening but saturated, so the client waits, and then times out.',
  },
  {
    from: 76.0,
    to: 82.0,
    text: 'Or the machine is gone. Or the server is fine and you simply cannot reach it.',
  },
  {
    from: 82.0,
    to: 89.5,
    text: 'Which program, on which machine, on which port — and what happened when something tried to connect?',
  },
];

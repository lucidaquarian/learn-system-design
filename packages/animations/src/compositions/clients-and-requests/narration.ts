import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the Clients, Requests, and Responses video. Seconds, in
 * order, non-overlapping. The scene boundaries in index.tsx are keyed to these.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.0,
    text: 'Two programs talk by taking turns. One sends a request; the other sends a response.',
  },
  {
    from: 7.0,
    to: 12.5,
    text: 'A request carries a method, a path, headers, and sometimes a body.',
  },
  {
    from: 12.5,
    to: 17.5,
    text: 'The method is a promise. GET is supposed to read something and change nothing.',
  },
  {
    from: 17.5,
    to: 22.0,
    text: 'The response comes back with a status code, its own headers, and its own body.',
  },
  {
    from: 22.0,
    to: 27.5,
    text: 'Status codes come in groups, and the group answers one question: whose move is it?',
  },
  { from: 27.5, to: 32.5, text: 'Two hundreds mean it worked.' },
  {
    from: 32.5,
    to: 37.5,
    text: 'Four hundreds mean you got it wrong. Sending the same request again will not help.',
  },
  {
    from: 37.5,
    to: 43.0,
    text: 'Five hundreds mean we got it wrong. The same request might succeed in ten seconds.',
  },
  { from: 43.0, to: 48.5, text: 'Client and server are roles, not kinds of software.' },
  {
    from: 48.5,
    to: 55.0,
    text: 'This service is a server to the browser and a client of the database, in the same second.',
  },
  {
    from: 55.0,
    to: 60.0,
    text: 'Now the uncomfortable part. Your service sends a request, and nothing comes back.',
  },
  { from: 60.0, to: 65.0, text: 'Maybe the request never arrived.' },
  { from: 65.0, to: 70.0, text: 'Maybe it arrived, and is still running right now.' },
  { from: 70.0, to: 75.5, text: 'Maybe it succeeded, and the response was lost coming back.' },
  { from: 75.5, to: 80.0, text: 'Maybe it failed, and that response was lost too.' },
  { from: 80.0, to: 84.0, text: 'From the client, all four look exactly the same.' },
  {
    from: 84.0,
    to: 91.0,
    text: 'Which is why a retry is a second attempt at something that may already have succeeded.',
  },
];

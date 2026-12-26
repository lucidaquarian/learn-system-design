import type { Cue } from '../../lib/narration';

/** Timed captions for the Authentication vs Authorization video. Seconds, in order, non-overlapping.
 *  Total run time must land between 45 and 120 seconds.
 *
 *  The scene boundaries in index.tsx are keyed to these, so moving a cue means
 *  checking the scene it belongs to. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'A request arrives with a valid token. Every check the handler runs passes.',
  },
  { from: 8.0, to: 13.5, text: 'It returns invoice eight eight two one.' },
  { from: 13.5, to: 19.5, text: 'Invoice eight eight two one belongs to somebody else.' },
  {
    from: 19.5,
    to: 25.5,
    text: 'Authentication succeeded. Authorization was never asked the question.',
  },
  {
    from: 25.5,
    to: 31.5,
    text: 'Authentication asks who is calling. Authorization asks what they may touch.',
  },
  {
    from: 31.5,
    to: 38.0,
    text: 'A broken authentication check is loud: the logs fill with accounts nobody recognises.',
  },
  {
    from: 38.0,
    to: 44.0,
    text: 'A broken authorization check is silent. Every response is a two hundred.',
  },
  {
    from: 44.0,
    to: 50.5,
    text: 'A session keeps the facts on the server, so revoking one is a deletion.',
  },
  {
    from: 50.5,
    to: 57.0,
    text: 'A signed token carries them along. Nothing to look up, and nothing to delete.',
  },
  {
    from: 57.0,
    to: 63.0,
    text: 'Short expiry is how you buy the revocation window back.',
  },
  { from: 63.0, to: 69.0, text: 'Roles are easy to audit, and they multiply.' },
  {
    from: 69.0,
    to: 75.5,
    text: 'Attributes express rules roles cannot, from sources that can be stale.',
  },
  {
    from: 75.5,
    to: 82.0,
    text: 'Relationships answer from the graph, which is how sharing actually works.',
  },
  {
    from: 82.0,
    to: 88.5,
    text: 'The gateway authenticates every request and can close whole routes.',
  },
  {
    from: 88.5,
    to: 95.0,
    text: 'It cannot know who owns invoice eight eight two one. That row is one layer further in.',
  },
  {
    from: 95.0,
    to: 101.5,
    text: 'And a service with broad credentials, acting for a user, is a confused deputy.',
  },
  {
    from: 101.5,
    to: 108.5,
    text: 'So ask which component knows both who is asking and what is being touched.',
  },
];

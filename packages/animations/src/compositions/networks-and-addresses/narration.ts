import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the How Machines Find Each Other video. Seconds, in order,
 * non-overlapping. The scene boundaries in index.tsx are keyed to these.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.0,
    text: 'On the machine, curl to localhost works. From anywhere else, the connection is refused.',
  },
  {
    from: 7.0,
    to: 13.0,
    text: 'Three causes, all of them addresses and ports. Here is how to tell them apart.',
  },
  {
    from: 13.0,
    to: 18.5,
    text: 'An IP address identifies a machine. A port identifies the program on it.',
  },
  {
    from: 18.5,
    to: 23.5,
    text: 'The address gets the packet to the building. The port gets it to the right desk.',
  },
  {
    from: 23.5,
    to: 30.0,
    text: 'And a connection is really four numbers: both addresses, and both ports.',
  },
  {
    from: 30.0,
    to: 35.0,
    text: 'Networking is layers, each solving one problem and trusting nothing beneath it.',
  },
  { from: 35.0, to: 40.0, text: 'Link: get this to the next device on this cable.' },
  {
    from: 40.0,
    to: 45.5,
    text: 'Network: get this packet to an address. It may be lost, duplicated or reordered.',
  },
  {
    from: 45.5,
    to: 52.0,
    text: 'Transport: number it, acknowledge it, resend it, and hand up a reliable stream. Ports live here.',
  },
  { from: 52.0, to: 56.5, text: 'Application: what the bytes actually mean.' },
  {
    from: 56.5,
    to: 62.5,
    text: 'Now addresses. Most of them cannot be reached from the internet at all.',
  },
  {
    from: 62.5,
    to: 68.5,
    text: 'These ranges are private, reused by millions of networks, and never leave them.',
  },
  {
    from: 68.5,
    to: 75.0,
    text: 'So your router rewrites the source on the way out, and remembers the swap.',
  },
  {
    from: 75.0,
    to: 81.0,
    text: 'A connection arriving unprompted matches nothing in that table, and is dropped.',
  },
  { from: 81.0, to: 86.0, text: 'Back to the puzzle. Bound to loopback: refused, immediately.' },
  { from: 86.0, to: 91.0, text: 'Blocked by a firewall: silence, and then a timeout.' },
  { from: 91.0, to: 96.0, text: 'A private address from outside its network: no route at all.' },
  {
    from: 96.0,
    to: 101.0,
    text: 'Same symptom, three causes — and each error comes from a different layer.',
  },
];

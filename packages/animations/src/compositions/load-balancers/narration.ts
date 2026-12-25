import type { Cue } from '../../lib/narration';

/** Timed captions for the Load Balancers: L4 vs L7 video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.0, text: 'A balancer can only decide using what it can see.' },
  {
    from: 8.0,
    to: 14.0,
    text: 'At layer four it sees addresses and ports, and nothing else. Fast, and nearly free.',
  },
  {
    from: 14.0,
    to: 20.0,
    text: 'At layer seven it decrypts and reads the request: method, path, headers, cookie.',
  },
  {
    from: 20.0,
    to: 26.0,
    text: 'So it can route by path and retry a failed call — and it pays for that in processor time.',
  },
  {
    from: 26.0,
    to: 32.0,
    text: 'Then: which instance? Round robin takes each in turn, ignoring what they are already doing.',
  },
  {
    from: 32.0,
    to: 38.5,
    text: 'Least connections follows real load, so an instance that has slowed stops being handed more.',
  },
  {
    from: 38.5,
    to: 45.0,
    text: 'Hashing sends the same client to the same instance, as long as the pool does not change.',
  },
  { from: 45.0, to: 51.0, text: 'Health checks decide who is in the pool at all.' },
  {
    from: 51.0,
    to: 57.5,
    text: 'A failing instance is removed, and draining lets the requests it already has finish.',
  },
  {
    from: 57.5,
    to: 64.0,
    text: 'If you pinned sessions to it, those users just lost theirs. Keep the state somewhere shared.',
  },
  {
    from: 64.0,
    to: 70.5,
    text: 'And the balancer is a box in the path too, so ask what happens when it fails.',
  },
  {
    from: 70.5,
    to: 77.0,
    text: 'Two of them, and something above that moves traffic: DNS, or an anycast address.',
  },
  {
    from: 77.0,
    to: 83.5,
    text: 'Each has its own reaction time, and the DNS one is a TTL you chose much earlier.',
  },
  {
    from: 83.5,
    to: 89.5,
    text: 'Ask it of every balancer you draw: what can it see, and who takes over?',
  },
];

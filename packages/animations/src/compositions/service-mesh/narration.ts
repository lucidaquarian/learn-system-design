import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the Service Discovery and Service Mesh video. Seconds, in
 * order, non-overlapping. Scene boundaries are keyed to these.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.8,
    text: 'Checkout calls pricing at an address somebody wrote in a configuration file.',
  },
  { from: 7.8, to: 13.2, text: 'At two in the morning the autoscaler replaced that instance.' },
  {
    from: 13.2,
    to: 19.5,
    text: 'Nothing in the repository is wrong, and every call now goes to a dead address.',
  },
  {
    from: 19.5,
    to: 25.5,
    text: 'So replace the address with a lookup. Instances register, and a health check removes them.',
  },
  {
    from: 25.5,
    to: 31.5,
    text: 'A registry of addresses that answered twelve seconds ago is a different thing.',
  },
  {
    from: 31.5,
    to: 37.5,
    text: 'Server-side discovery hides it behind one stable address the caller already knows.',
  },
  {
    from: 37.5,
    to: 44.0,
    text: 'Client-side discovery costs a library, and lets the caller prefer its own zone.',
  },
  {
    from: 44.0,
    to: 50.0,
    text: 'But finding an instance is one line of the call. The rest is everything around it.',
  },
  {
    from: 50.0,
    to: 56.5,
    text: 'Timeouts, retries, mutual TLS, trace headers — in four languages, at four versions.',
  },
  {
    from: 56.5,
    to: 62.5,
    text: 'The outage comes from the library nobody updated, retrying five times with no jitter.',
  },
  {
    from: 62.5,
    to: 69.0,
    text: 'So put a proxy beside every instance and route all of its traffic through it.',
  },
  {
    from: 69.0,
    to: 75.5,
    text: 'Those proxies are the data plane. What configures them is the control plane.',
  },
  {
    from: 75.5,
    to: 81.5,
    text: 'One retry policy, stated once, applied the same way in every language.',
  },
  {
    from: 81.5,
    to: 87.5,
    text: 'And it charges two extra hops per call, a new failure mode, and a system to operate.',
  },
  {
    from: 87.5,
    to: 93.5,
    text: 'Under ten services in one language, a shared library and a balancer do most of this.',
  },
  { from: 93.5, to: 99.0, text: 'So ask what the mesh adds that you do not already have.' },
];

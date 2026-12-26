import type { Cue } from '../../lib/narration';

/** Timed captions for the Design an LLM Gateway video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these, so
 *  changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.5, text: 'Fourteen teams, three providers, nine keys, and one invoice.' },
  { from: 8.5, to: 15.0, text: 'A gateway is the standard answer. It is also on everyone\u2019s critical path.' },
  {
    from: 15.0,
    to: 22.0,
    text: 'So it holds no prompts, no retrieval, and no business logic.',
  },
  { from: 22.0, to: 28.5, text: 'Callers ask for a capability. The router picks the provider.' },
  { from: 28.5, to: 35.0, text: 'By capability, then by cost, then by latency.' },
  { from: 35.0, to: 41.5, text: 'And it fails over, because only the gateway sees a provider degrading.' },
  { from: 41.5, to: 48.0, text: 'But failover is not transparent. Evaluate every model you would fall back to.' },
  { from: 48.0, to: 54.5, text: 'Routing is the advertisement. Accounting is the reason.' },
  {
    from: 54.5,
    to: 61.0,
    text: 'One place sees every call, so one place can hold every budget.',
  },
  { from: 61.0, to: 67.5, text: 'And tenant means two things: the team, and the team\u2019s own customer.' },
  { from: 67.5, to: 74.0, text: 'Cache here too \u2014 but the key must carry the tenant.' },
  {
    from: 74.0,
    to: 80.5,
    text: 'A shared hit between tenants leaks data with no error and no log line.',
  },
  { from: 80.5, to: 87.0, text: 'It sees every prompt, which makes it the best place to measure.' },
  { from: 87.0, to: 93.5, text: 'And the worst place to keep what it sees. Redact, sample, expire.' },
  {
    from: 93.5,
    to: 100.0,
    text: 'Decide what it must never contain, who owns a budget, and what happens to a prompt.',
  },
];

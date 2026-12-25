import type { Cue } from '../../lib/narration';

/** Timed captions for the Chaos Engineering in Practice video. Seconds, in
 *  order, non-overlapping; the scenes key to these. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.4, text: 'Find out at a time you chose, with an abort button in reach.' },
  { from: 8.4, to: 14.4, text: 'Or find out at four in the morning on a Sunday, from a customer.' },
  { from: 14.4, to: 20.4, text: 'Every control in this module is a belief until something has tested it.' },
  { from: 20.4, to: 26.4, text: 'So write down what normal looks like, in things a user feels.' },
  { from: 26.4, to: 32.4, text: 'Then a specific prediction. Not: let us see what happens.' },
  { from: 32.4, to: 38.4, text: 'A blast radius you decided: one instance, one cell, one percent.' },
  { from: 38.4, to: 44.4, text: 'And an abort condition, wired up before anything is injected.' },
  { from: 44.4, to: 50.4, text: 'Start with something that cannot plausibly cause an incident.' },
  { from: 50.4, to: 56.4, text: 'Kill one stateless instance, in staging, in business hours.' },
  { from: 56.4, to: 62.4, text: 'The alert did not fire, the dashboard does not exist, and nobody had access.' },
  { from: 62.4, to: 68.4, text: 'Those are the findings. Each step after adds exactly one unfamiliar thing.' },
  { from: 68.4, to: 74.4, text: 'Latency teaches the most per unit of risk, because slow is what controls handle worst.' },
  { from: 74.4, to: 80.4, text: 'Errors test the thresholds. Exhaustion finds what is invisible until it is gone.' },
  { from: 80.4, to: 86.4, text: 'And removing a cache is always worse than expected.' },
  { from: 86.4, to: 92.4, text: 'At ninety-five percent hit rate, losing it multiplies database load by twenty.' },
  { from: 92.4, to: 98.4, text: 'The prediction held: record it, with the date, because it decays.' },
  { from: 98.4, to: 104.4, text: 'The prediction failed: fix it, then re-run the identical experiment.' },
  { from: 104.4, to: 110.4, text: 'And we knew that is a finding too: a known problem, still here, now reproducible.' },
  { from: 110.4, to: 117.4, text: 'A game day finds the runbook naming someone who left two years ago.' },
];

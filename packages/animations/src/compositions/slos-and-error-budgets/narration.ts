import type { Cue } from '../../lib/narration';

/** Timed captions for the SLOs and Error Budgets video. Seconds, in order,
 *  non-overlapping; the scenes in index.tsx key to these. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.0, text: 'Forty-one of forty-three allowed minutes, spent by the eleventh.' },
  { from: 8.0, to: 14.4, text: 'One engineer wants to freeze the migration. The other says nobody has complained.' },
  { from: 14.4, to: 20.0, text: 'An indicator is a measurement. The fraction of requests that succeeded.' },
  { from: 20.0, to: 26.0, text: 'An objective is a target for it, chosen by you. A promise to yourselves.' },
  { from: 26.0, to: 32.4, text: 'An agreement is a contract, with a refund attached. It should always be the looser one.' },
  { from: 32.4, to: 38.0, text: 'The usual mistake is measuring the server instead of the service.' },
  { from: 38.0, to: 44.0, text: 'No user has ever noticed a CPU, and every instance can be healthy while nothing is served.' },
  { from: 44.0, to: 50.4, text: 'Measure what a user would recognise, as close to the user as you can get.' },
  { from: 50.4, to: 56.0, text: 'Point one percent of thirty days is forty-three minutes. Same number, said usefully.' },
  { from: 56.0, to: 62.0, text: 'Not a line you must not cross, but a quantity you are permitted to spend.' },
  { from: 62.0, to: 68.4, text: 'An unspent budget is reliability you bought and did not use.' },
  { from: 68.4, to: 74.0, text: 'Each nine costs about ten times the last one, and users cannot tell the top two apart.' },
  { from: 74.0, to: 80.0, text: 'Alerting when the budget is gone is alerting after the fact.' },
  { from: 80.0, to: 86.0, text: 'Burn rate is how fast you are spending against the rate that would just last the month.' },
  { from: 86.0, to: 92.4, text: 'Fourteen times, over an hour, spends the whole month in two days. That is a page.' },
  { from: 92.4, to: 98.4, text: 'A slow window catches the leak that would never trip the fast one.' },
  { from: 98.4, to: 106.0, text: 'If nothing changes when the budget is gone, you do not have a budget. You have a chart.' },
];

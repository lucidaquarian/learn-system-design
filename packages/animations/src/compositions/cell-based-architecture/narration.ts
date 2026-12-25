import type { Cue } from '../../lib/narration';

/** Timed captions for the Cells, Blast Radius, and Shuffle Sharding video.
 *  Seconds, in order, non-overlapping; the scenes key to these. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.0, text: 'A bad migration ran at two minutes past two. By four minutes past, all nine thousand customers saw it.' },
  { from: 8.0, to: 14.4, text: 'Nothing in that is about the migration. It is about there being one place for it to run.' },
  { from: 14.4, to: 20.0, text: 'A cell is a complete copy of the service, serving a fixed slice of your customers.' },
  { from: 20.0, to: 26.0, text: 'Own compute, own data, own cache, and no runtime dependency on any other cell.' },
  { from: 26.0, to: 32.4, text: 'With nine, the same migration reaches an eleventh of them, and eight healthy copies remain.' },
  { from: 32.4, to: 38.0, text: 'How many customers may one failure take out? That is a question the business can answer.' },
  { from: 38.0, to: 44.0, text: 'By tenant, by region, or by workload class.' },
  { from: 44.0, to: 50.4, text: 'Two sites with one idle means a failure reaches everyone until you switch.' },
  { from: 50.4, to: 56.4, text: 'Three active sites means it reaches a third, and the spare each must carry falls.' },
  { from: 56.4, to: 62.0, text: 'But something has to map a request to its cell, and that router is on every path.' },
  { from: 62.0, to: 68.0, text: 'Its failure is a total outage, and it is the thing cells cannot protect you from.' },
  { from: 68.0, to: 74.4, text: 'So: a lookup on a stable key, cacheable, stale-tolerant, and ideally done in DNS.' },
  { from: 74.4, to: 80.0, text: 'And if a change reaches every cell in minutes, you bought cells and kept one blast radius.' },
  { from: 80.0, to: 86.4, text: 'One cell, then a few, then the rest, with a bake long enough to see the failure you fear.' },
  { from: 86.4, to: 92.0, text: 'Some workloads have no tenant to pin, so there is nothing to assign.' },
  { from: 92.0, to: 98.0, text: 'Give each customer a random pair of workers out of nine. There are thirty-six pairs.' },
  { from: 98.0, to: 104.4, text: 'One poisoned pair takes down the customers who share that exact pair. Roughly one in thirty-six.' },
  { from: 104.4, to: 111.0, text: 'Which is the question cells exist to make answerable: who else is affected?' },
];

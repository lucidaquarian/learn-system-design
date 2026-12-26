import type { Cue } from '../../lib/narration';

/** Timed captions for the Backups, RPO, and RTO video. Seconds, in order,
 *  non-overlapping; the scenes in index.tsx key to these. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.4, text: 'At 03:14 a migration sets every balance to zero, without its where clause.' },
  { from: 8.4, to: 14.4, text: 'It reaches all three replicas in forty milliseconds. The replication worked.' },
  { from: 14.4, to: 20.4, text: 'How much recent data may you lose? That is the recovery point.' },
  { from: 20.4, to: 26.4, text: 'How long may you be unable to serve? That is the recovery time.' },
  { from: 26.4, to: 32.4, text: 'They are independent, and ask for both per data set.' },
  { from: 32.4, to: 38.4, text: 'A replica is live, and protects against losing a machine or a region.' },
  { from: 38.4, to: 44.4, text: 'It protects against nothing that is itself a write.' },
  { from: 44.4, to: 50.4, text: 'A snapshot is fast and usually sits beside the thing it images.' },
  { from: 50.4, to: 56.4, text: 'A backup is deliberately separate: another account, another key, another region.' },
  { from: 56.4, to: 62.4, text: 'And a backup you have never restored is a file you believe in.' },
  { from: 62.4, to: 68.4, text: 'The key is in the system that is down. The restore takes eleven hours.' },
  { from: 68.4, to: 74.4, text: 'The job failed five weeks ago and nobody wired up the alert.' },
  { from: 74.4, to: 80.4, text: 'Cold is backups and a plan: cheapest, and hours to come back.' },
  { from: 80.4, to: 86.4, text: 'Warm is a smaller copy running, replicating: promote, scale up, repoint.' },
  { from: 86.4, to: 92.4, text: 'Active-active has nothing to promote, and a failure reaches one region\u2019s share.' },
  { from: 92.4, to: 98.4, text: 'Then the list the diagram does not have. DNS caches for the whole time-to-live.' },
  { from: 98.4, to: 104.4, text: 'Certificates for the same names, renewed without the primary.' },
  { from: 104.4, to: 110.4, text: 'And when the primary returns, each side has writes the other never saw.' },
  { from: 110.4, to: 117.4, text: 'Plus the runbook, if it lives in a wiki hosted in the region that is down.' },
];

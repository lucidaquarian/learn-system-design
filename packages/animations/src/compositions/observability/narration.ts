import type { Cue } from '../../lib/narration';

/** Timed captions for the Metrics, Logs, and Traces video. Seconds, in order,
 *  non-overlapping; the scenes in index.tsx key to these. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.0, text: 'Checkout\u2019s ninety-ninth percentile is four seconds. Yesterday it was four hundred milliseconds.' },
  { from: 8.0, to: 14.0, text: 'A dashboard per service, nine log streams, and eleven people asking who deployed.' },
  { from: 14.0, to: 20.4, text: 'Everything needed to find it was already being collected.' },
  { from: 20.4, to: 26.0, text: 'Metrics are numbers over time. They answer: is it broken, and since when?' },
  { from: 26.0, to: 32.0, text: 'Logs are single events with detail. They answer: what happened in this service?' },
  { from: 32.0, to: 38.0, text: 'Traces follow one request across every service. They answer: where did the time go?' },
  { from: 38.0, to: 44.4, text: 'Forty minutes went on asking a trace question of a wall of dashboards.' },
  { from: 44.4, to: 50.0, text: 'A metric is stored once per combination of its labels.' },
  { from: 50.0, to: 56.0, text: 'Endpoint, status and region is seven hundred series. Add a user id and it is nearly three billion.' },
  { from: 56.0, to: 62.4, text: 'And it fails by taking down the monitoring you were about to debug with.' },
  { from: 62.4, to: 68.0, text: 'A span is one unit of work, with a start, a duration and a parent.' },
  { from: 68.0, to: 74.0, text: 'The slow request is not uniformly slow. Almost every span is as fast as it was.' },
  { from: 74.0, to: 80.0, text: 'One call to the rate provider is three-quarters of the total, on its own.' },
  { from: 80.0, to: 86.4, text: 'The trace id rides along in a header, so each service can attach to the right parent.' },
  { from: 86.4, to: 92.0, text: 'Start from the symptom a user would report: is it broken?' },
  { from: 92.0, to: 98.0, text: 'Drill to which part with traces, because that is where cross-service time shows up.' },
  { from: 98.0, to: 104.4, text: 'Then to what exactly, with that service\u2019s logs, joined on one correlation id.' },
  { from: 104.4, to: 111.0, text: 'The expensive part of an incident is rarely the missing data. It is not knowing the question.' },
];

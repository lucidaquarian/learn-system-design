import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the Multi-Region and Active-Active video. Seconds, in
 * order, non-overlapping. Scene boundaries are keyed to these.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.4,
    text: 'Going multi-region is three different projects wearing the same name.',
  },
  {
    from: 8.4,
    to: 14.6,
    text: 'Latency wants compute near users. That is mostly a reads problem.',
  },
  {
    from: 14.6,
    to: 20.8,
    text: 'Availability is about the write path and the data, and it is the expensive one.',
  },
  {
    from: 20.8,
    to: 27.0,
    text: 'Residency says some records may not leave, which forbids replicating everywhere.',
  },
  {
    from: 27.0,
    to: 33.5,
    text: 'Active-passive keeps one write path, so there is nothing to reconcile.',
  },
  {
    from: 33.5,
    to: 40.0,
    text: 'Cold standby: backups and nothing running. Six hours of data, four hours down.',
  },
  {
    from: 40.0,
    to: 46.5,
    text: 'Warm standby: ten seconds of data, and eleven minutes that are a sum of parts.',
  },
  {
    from: 46.5,
    to: 53.0,
    text: 'Detect, wait out the DNS cache, promote the database, scale the fleet up.',
  },
  {
    from: 53.0,
    to: 59.5,
    text: 'Active-active runs everywhere, so one failure costs one region of users.',
  },
  {
    from: 59.5,
    to: 66.0,
    text: 'Reads are the easy half. The writes decide the design.',
  },
  {
    from: 66.0,
    to: 72.5,
    text: 'One write region: local reads everywhere, and a round trip on every write.',
  },
  {
    from: 72.5,
    to: 79.0,
    text: 'Partitioned writes: each record has a home region, so there are no conflicts.',
  },
  {
    from: 79.0,
    to: 85.5,
    text: 'Or accept writes anywhere, and own a conflict rule for every type you store.',
  },
  {
    from: 85.5,
    to: 92.0,
    text: 'Then failover is a routing change: DNS in minutes, anycast in seconds.',
  },
  {
    from: 92.0,
    to: 98.5,
    text: 'And a region loss costs in-flight work, and the writes not yet replicated.',
  },
  {
    from: 98.5,
    to: 105.0,
    text: 'Worse is split brain: the network fails and both regions believe they are in charge.',
  },
  {
    from: 105.0,
    to: 111.0,
    text: 'So name which of the three you are buying, and the write path you chose.',
  },
];

import type { Cue } from '../../lib/narration';

/** Timed captions for the Kafka: Partitions, Consumer Groups, Offsets video.
 *  Seconds, in order, non-overlapping. The scene timings in index.tsx are keyed
 *  to these, so changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  { from: 2.4, to: 7.2, text: 'A topic is one named stream. One log, read by one reader.' },
  {
    from: 7.2,
    to: 12.0,
    text: 'That ceiling is whatever a single reader can manage, so the topic is split.',
  },
  {
    from: 12.0,
    to: 16.4,
    text: 'Four partitions. Each is its own log, with its own record numbers.',
  },
  {
    from: 16.4,
    to: 22.0,
    text: 'A consumer group shares the topic. Every partition goes to one member.',
  },
  { from: 22.0, to: 27.5, text: 'Four members, four partitions, one each. That is the ceiling.' },
  {
    from: 27.5,
    to: 33.5,
    text: 'A fifth member is not slower. It is idle, because a partition is never split.',
  },
  {
    from: 33.5,
    to: 39.5,
    text: 'Records with the same key always land in the same partition, in order.',
  },
  {
    from: 39.5,
    to: 45.0,
    text: 'So ordering holds inside a partition, and nowhere else in the topic.',
  },
  {
    from: 45.0,
    to: 52.4,
    text: 'Each group also stores an offset per partition: the record it has committed up to.',
  },
  {
    from: 52.4,
    to: 58.0,
    text: 'Say this consumer has committed through record three and is working on four, five and six.',
  },
  {
    from: 58.0,
    to: 63.5,
    text: 'It dies. The group rebalances and hands the partition elsewhere.',
  },
  {
    from: 63.5,
    to: 69.0,
    text: 'The new owner resumes at the committed offset, so four, five and six run again.',
  },
  {
    from: 69.0,
    to: 72.4,
    text: 'Commit before the work instead, and those three are never processed at all.',
  },
  { from: 72.4, to: 79.0, text: 'The partition is the answer to almost every Kafka question.' },
];

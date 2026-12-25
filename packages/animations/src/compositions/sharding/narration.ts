import type { Cue } from '../../lib/narration';

/** Timed captions for the Sharding and Partition Keys video. Seconds, in
 *  order, non-overlapping. Scene boundaries in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Replication gave you reads. Every write still goes through one machine.',
  },
  {
    from: 8.0,
    to: 14.0,
    text: 'Replication gives every node the whole dataset. Sharding gives each one a slice.',
  },
  {
    from: 14.0,
    to: 20.0,
    text: 'In practice you do both: several shards, each of them replicated.',
  },
  {
    from: 20.0,
    to: 26.0,
    text: 'One field decides which shard a row lives on. That is the partition key.',
  },
  {
    from: 26.0,
    to: 32.5,
    text: 'Range partitioning gives each shard a span of values, so a range query is one hop.',
  },
  {
    from: 32.5,
    to: 39.0,
    text: 'But partition by date, and every new write lands on the newest shard.',
  },
  { from: 39.0, to: 45.5, text: 'Hashing spreads the rows evenly, and throws the ordering away.' },
  {
    from: 45.5,
    to: 52.0,
    text: 'So now a range query has to ask every shard and merge the answers.',
  },
  { from: 52.0, to: 58.5, text: 'A fan-out waits for the slowest reply, not the average one.' },
  {
    from: 58.5,
    to: 65.0,
    text: 'And two rows on two machines cannot be updated atomically by either of them.',
  },
  {
    from: 65.0,
    to: 71.5,
    text: 'So design the key such that anything which must be transactional lands on one shard.',
  },
  { from: 71.5, to: 78.0, text: 'Hashing balances keys. It does not balance traffic.' },
  {
    from: 78.0,
    to: 84.5,
    text: 'One tenant, one product, one celebrity: one key, one shard, all of the load.',
  },
  {
    from: 84.5,
    to: 91.0,
    text: 'The fix is to stop letting one key be one key. It is never a better hash function.',
  },
  {
    from: 91.0,
    to: 97.0,
    text: 'Ask which query must be single-shard, and which key is hottest.',
  },
];

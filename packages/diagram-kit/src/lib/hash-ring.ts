/**
 * The arithmetic behind consistent hashing, kept separate from the drawing so
 * the lesson's central claim — that adding the Nth node moves about 1/N of
 * keys, where modulo hashing moves nearly all of them — is unit-tested rather
 * than merely asserted in prose.
 */

/**
 * FNV-1a with murmur3's fmix32 finaliser.
 *
 * FNV-1a alone clusters short, similar strings ("user:1", "user:2") into
 * neighbouring buckets, which would make the ring visualisation lie about how
 * evenly keys spread. The finaliser fixes the avalanche. This is a hash for
 * teaching and for distributing load, not for security.
 */
export function hash32(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

export const HASH_SPACE = 2 ** 32;

/** A hash mapped onto the ring as a fraction of one full turn, in [0, 1). */
export const ringFraction = (input: string): number => hash32(input) / HASH_SPACE;

export interface RingEntry {
  /** The physical node this position belongs to. */
  node: string;
  /** Which replica of that node this is; 0 when virtual nodes are off. */
  replica: number;
  /** Position around the ring, in [0, 1). */
  position: number;
}

/**
 * Places each node at `replicas` positions around the ring. One replica per
 * node is the naive ring; more replicas is what makes the load even, because
 * each node then owns many small arcs instead of one arbitrarily sized one.
 */
export function buildRing(nodes: readonly string[], replicas = 1): RingEntry[] {
  const entries: RingEntry[] = [];
  for (const node of nodes) {
    for (let replica = 0; replica < replicas; replica += 1) {
      entries.push({
        node,
        replica,
        position: ringFraction(replicas === 1 ? node : `${node}#${replica}`),
      });
    }
  }
  return entries.sort((a, b) => a.position - b.position || a.node.localeCompare(b.node));
}

/**
 * The first entry clockwise from `position`, wrapping past the top of the ring.
 * Binary search: the ring is sorted and can hold thousands of virtual nodes.
 */
export function entryAt(ring: readonly RingEntry[], position: number): RingEntry | null {
  if (ring.length === 0) return null;

  let low = 0;
  let high = ring.length - 1;
  let found = -1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    if ((ring[mid] as RingEntry).position >= position) {
      found = mid;
      high = mid - 1;
    } else {
      low = mid + 1;
    }
  }
  // Past the last entry the ring wraps around to the first.
  return (found === -1 ? ring[0] : ring[found]) as RingEntry;
}

/** The physical node responsible for a key. */
export function ownerOf(ring: readonly RingEntry[], key: string): string | null {
  return entryAt(ring, ringFraction(key))?.node ?? null;
}

export const assignKeys = (
  ring: readonly RingEntry[],
  keys: readonly string[],
): Map<string, string | null> => new Map(keys.map((key) => [key, ownerOf(ring, key)]));

/**
 * The fraction of keys that change owner between two ring configurations.
 * This is the number the whole technique exists to keep small.
 */
export function remapFraction(
  before: readonly RingEntry[],
  after: readonly RingEntry[],
  keys: readonly string[],
): number {
  if (keys.length === 0) return 0;
  let moved = 0;
  for (const key of keys) {
    if (ownerOf(before, key) !== ownerOf(after, key)) moved += 1;
  }
  return moved / keys.length;
}

/** Which node a key lands on under `hash(key) % nodeCount`, the naive scheme. */
export const moduloOwner = (key: string, nodes: readonly string[]): string | null =>
  nodes.length === 0 ? null : (nodes[hash32(key) % nodes.length] as string);

/** The same measurement for modulo hashing, for side-by-side comparison. */
export function moduloRemapFraction(
  before: readonly string[],
  after: readonly string[],
  keys: readonly string[],
): number {
  if (keys.length === 0) return 0;
  let moved = 0;
  for (const key of keys) {
    if (moduloOwner(key, before) !== moduloOwner(key, after)) moved += 1;
  }
  return moved / keys.length;
}

export interface LoadStats {
  /** node -> number of sample keys it owns. */
  counts: Map<string, number>;
  /**
   * Largest arc share divided by the fair share. 1.0 is perfectly even.
   *
   * Measured from arc length rather than from the sample keys on purpose: arc
   * length is the property of the ring itself, so the figure does not wobble
   * with how many keys happen to be drawn. Sampling 240 keys to judge a ring's
   * balance reports the sample's noise, not the ring's shape.
   */
  peakToMean: number;
  /** Share of the ring's circumference each node owns, by arc length. */
  shares: Map<string, number>;
}

/** How evenly the keyspace is actually spread across the physical nodes. */
export function loadStats(ring: readonly RingEntry[], keys: readonly string[]): LoadStats {
  const nodes = [...new Set(ring.map((entry) => entry.node))];
  const counts = new Map<string, number>(nodes.map((node) => [node, 0]));

  for (const key of keys) {
    const owner = ownerOf(ring, key);
    if (owner) counts.set(owner, (counts.get(owner) ?? 0) + 1);
  }

  const shares = new Map<string, number>(nodes.map((node) => [node, 0]));
  for (let i = 0; i < ring.length; i += 1) {
    const entry = ring[i] as RingEntry;
    const previous = ring[(i - 1 + ring.length) % ring.length] as RingEntry;
    // The arc an entry owns runs from the previous entry up to this one.
    const arc =
      i === 0 ? entry.position + (1 - previous.position) : entry.position - previous.position;
    shares.set(entry.node, (shares.get(entry.node) ?? 0) + arc);
  }

  const peakShare = Math.max(...[...shares.values()], 0);
  const fairShare = 1 / Math.max(1, nodes.length);
  return { counts, peakToMean: nodes.length === 0 ? 1 : peakShare / fairShare, shares };
}

/** Stable sample keys, so the widget and the video show the same picture. */
export const sampleKeys = (count: number, prefix = 'key'): string[] =>
  Array.from({ length: count }, (_, i) => `${prefix}:${i}`);

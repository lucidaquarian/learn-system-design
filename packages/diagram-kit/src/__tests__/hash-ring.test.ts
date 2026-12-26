import { describe, expect, it } from 'vitest';
import {
  buildRing,
  entryAt,
  hash32,
  loadStats,
  moduloRemapFraction,
  ownerOf,
  remapFraction,
  ringFraction,
  sampleKeys,
} from '../lib/hash-ring';

const NODES = ['node-a', 'node-b', 'node-c', 'node-d'];
const KEYS = sampleKeys(4000);

describe('hash32', () => {
  it('is deterministic', () => {
    expect(hash32('consistent-hashing')).toBe(hash32('consistent-hashing'));
  });

  it('stays inside the unsigned 32-bit range', () => {
    for (const key of sampleKeys(500)) {
      const h = hash32(key);
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThan(2 ** 32);
      expect(Number.isInteger(h)).toBe(true);
    }
  });

  it('spreads adjacent keys across the space rather than clustering them', () => {
    // The reason for the fmix32 finaliser: without it "key:1" and "key:2" land
    // next to each other and the ring visualisation would misrepresent spread.
    const buckets = new Array(10).fill(0);
    for (const key of sampleKeys(10_000)) {
      buckets[Math.floor(ringFraction(key) * 10)] += 1;
    }
    for (const count of buckets) {
      expect(count).toBeGreaterThan(700);
      expect(count).toBeLessThan(1300);
    }
  });
});

describe('entryAt', () => {
  it('returns null for an empty ring', () => {
    expect(entryAt([], 0.5)).toBeNull();
  });

  it('walks clockwise to the next entry', () => {
    const ring = [
      { node: 'a', replica: 0, position: 0.25 },
      { node: 'b', replica: 0, position: 0.75 },
    ];
    expect(entryAt(ring, 0.1)?.node).toBe('a');
    expect(entryAt(ring, 0.25)?.node).toBe('a');
    expect(entryAt(ring, 0.26)?.node).toBe('b');
  });

  it('wraps past the last entry back to the first', () => {
    const ring = [
      { node: 'a', replica: 0, position: 0.25 },
      { node: 'b', replica: 0, position: 0.75 },
    ];
    expect(entryAt(ring, 0.9)?.node).toBe('a');
  });

  it('agrees with a linear scan across the whole ring', () => {
    const ring = buildRing(NODES, 8);
    for (const key of sampleKeys(300)) {
      const position = ringFraction(key);
      const linear = ring.find((entry) => entry.position >= position) ?? ring[0];
      expect(entryAt(ring, position)).toEqual(linear);
    }
  });
});

describe('remapFraction — the claim the lesson is built on', () => {
  it('moves roughly 1/N of keys when the Nth node joins', () => {
    // Growing from 4 nodes to 5: about a fifth of the keyspace should move.
    const before = buildRing(NODES, 200);
    const after = buildRing([...NODES, 'node-e'], 200);
    const moved = remapFraction(before, after, KEYS);

    expect(moved).toBeGreaterThan(0.14);
    expect(moved).toBeLessThan(0.26);
  });

  it('moves 28.4% at one position per node, which is the figure the lesson quotes', () => {
    // "What a new server actually costs" is the one-position-per-server ring,
    // and 28.4% against modulo's 80.1% is the only pair of figures the lesson
    // states outright. Every other case here builds its rings with 200
    // replicas, so until this test existed the quoted number was the one
    // number in the lesson that nothing pinned - and it shipped wrong.
    const keys = sampleKeys(200_000);
    const moved = remapFraction(buildRing(NODES, 1), buildRing([...NODES, 'node-e'], 1), keys);
    const modulo = moduloRemapFraction(NODES, [...NODES, 'node-e'], keys);

    expect(moved).toBeCloseTo(0.284, 3);
    expect(modulo).toBeCloseTo(0.801, 3);
  });

  it('moves nearly everything under modulo hashing, for the same change', () => {
    const moved = moduloRemapFraction(NODES, [...NODES, 'node-e'], KEYS);
    // hash % 4 to hash % 5 rearranges almost the entire keyspace.
    expect(moved).toBeGreaterThan(0.7);
  });

  it('is dramatically better than modulo hashing, which is the whole point', () => {
    const consistent = remapFraction(
      buildRing(NODES, 200),
      buildRing([...NODES, 'node-e'], 200),
      KEYS,
    );
    const modulo = moduloRemapFraction(NODES, [...NODES, 'node-e'], KEYS);
    expect(modulo / consistent).toBeGreaterThan(3);
  });

  it('only moves keys onto the joining node, never between existing nodes', () => {
    const before = buildRing(NODES, 200);
    const after = buildRing([...NODES, 'node-e'], 200);
    for (const key of KEYS) {
      const from = ownerOf(before, key);
      const to = ownerOf(after, key);
      if (from !== to) expect(to).toBe('node-e');
    }
  });

  it('moves a departing node’s keys and no others', () => {
    const before = buildRing(NODES, 200);
    const after = buildRing(['node-a', 'node-b', 'node-c'], 200);
    for (const key of KEYS) {
      const from = ownerOf(before, key);
      const to = ownerOf(after, key);
      if (from !== to) expect(from).toBe('node-d');
    }
  });

  it('is zero when nothing changes', () => {
    const ring = buildRing(NODES, 50);
    expect(remapFraction(ring, buildRing(NODES, 50), KEYS)).toBe(0);
  });

  it('is zero for an empty key set', () => {
    expect(remapFraction(buildRing(NODES), buildRing(['x']), [])).toBe(0);
  });
});

describe('loadStats — why virtual nodes exist', () => {
  /*
   * These pin the exact figures the lessons and the narration quote, rather
   * than a loose bound. CONTENT-REVIEW.md says every quantitative claim in
   * `consistent-hashing` is asserted here instead of being flagged for a human
   * — that was only true of the direction, not the number, until these.
   * The ring is deterministic (fixed hash, fixed sample keys), so an exact
   * assertion is as stable as an inequality and actually guards the prose.
   */
  it('is badly skewed with one position per node', () => {
    // Four arbitrary points on a circle do not divide it into four equal arcs.
    // `consistent-hashing.mdx`: "the busiest owning 1.94 times its fair share".
    expect(loadStats(buildRing(NODES, 1), KEYS).peakToMean).toBeCloseTo(1.94, 2);
  });

  it('is skewed worse again at five nodes, one position each', () => {
    // The narration at 60.0s says "nearly two and a half times its fair share",
    // and by then the ring on screen has five nodes, not four.
    expect(loadStats(buildRing([...NODES, 'node-e'], 1), KEYS).peakToMean).toBeCloseTo(2.42, 2);
  });

  it('evens out as replicas increase', () => {
    const naive = loadStats(buildRing(NODES, 1), KEYS).peakToMean;
    const many = loadStats(buildRing(NODES, 200), KEYS).peakToMean;
    expect(many).toBeLessThan(naive);
    // `consistent-hashing.mdx` quotes 1.08 at 128 positions per server.
    expect(loadStats(buildRing(NODES, 128), KEYS).peakToMean).toBeCloseTo(1.08, 2);
    expect(many).toBeLessThan(1.2);
  });

  it('assigns every key to some node', () => {
    const stats = loadStats(buildRing(NODES, 64), KEYS);
    expect([...stats.counts.values()].reduce((a, b) => a + b, 0)).toBe(KEYS.length);
  });

  it('arc shares sum to the full ring', () => {
    const stats = loadStats(buildRing(NODES, 64), KEYS);
    expect([...stats.shares.values()].reduce((a, b) => a + b, 0)).toBeCloseTo(1, 6);
  });
});

describe('ownerOf', () => {
  it('returns null when there are no nodes', () => {
    expect(ownerOf([], 'key:1')).toBeNull();
  });

  it('sends every key to the single node when there is only one', () => {
    const ring = buildRing(['only'], 16);
    for (const key of sampleKeys(200)) expect(ownerOf(ring, key)).toBe('only');
  });
});

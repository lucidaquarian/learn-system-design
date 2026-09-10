# Content review

Technical claims a worker was less than fully confident about, grouped by
module, for a human with domain expertise to confirm. Everything here is
believed correct and is phrased conservatively in the lesson; this file exists
so that "believed correct" is auditable rather than invisible.

Claims that are _measured by code in this repository_ are not listed here — they
are covered by unit tests instead, which is a stronger guarantee. Where a lesson
quotes a number, the test that produces it is named.

---

## m2-storage-fundamentals

### consistent-hashing

**Verified by tests, not listed as uncertain** — every quantitative claim in
this lesson is produced by `packages/diagram-kit/src/lib/hash-ring.ts` and
asserted in `packages/diagram-kit/src/__tests__/hash-ring.test.ts`:

| Claim in the lesson                             | Where it is checked                                 |
| ----------------------------------------------- | --------------------------------------------------- |
| Modulo 4 to 5 relocates ~80% of keys            | `moves nearly everything under modulo hashing`      |
| The ring relocates ~1/N when the Nth node joins | `moves roughly 1/N of keys when the Nth node joins` |
| Only keys landing on the new node move          | `only moves keys onto the joining node`             |
| Removing a node moves only that node's keys     | `moves a departing node's keys and no others`       |
| One position per node is badly skewed (1.94x)   | `is badly skewed with one position per node`        |
| Many positions even it out (1.08x at 128)       | `evens out as replicas increase`                    |

**For human confirmation:**

1. **Attribution and dates.** The lesson says the technique "comes from a 1997
   paper on distributed web caching, and reached most engineers through
   Amazon's 2007 Dynamo paper." Both dates are stated from memory. Worth
   confirming against Karger et al., _Consistent Hashing and Random Trees_
   (STOC 1997) and DeCandia et al., _Dynamo_ (SOSP 2007).

2. **Systems named.** Cassandra, Riak, memcached clients using ketama, and
   Envoy's ring hash load balancing policy are named as places consistent
   hashing appears. The lesson deliberately does **not** quote any system's
   default virtual-node count, because those defaults have changed across
   versions (Cassandra's `num_tokens` in particular). If a reviewer wants a
   concrete default added, it needs a version attached.

3. **"Skip successors in the same rack or availability zone."** Stated as what
   production implementations do when walking the ring for replicas. True of
   the Dynamo lineage; a reviewer should confirm it is fair to state as a
   general practice rather than a Dynamo-specific one.

4. **The 40 ms session rebuild and 8,000 rebuilds/second ceiling** in the staff
   exercise are invented parameters for the scenario, not measurements. They are
   internally consistent and the exercise asks the learner to derive from them.
   Flagged so no one mistakes them for reference figures.

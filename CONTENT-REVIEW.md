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

---

## b0-how-software-runs

Eight claims, in full in `progress/b0-how-software-runs.md`. All are hedged in the lesson; none
is measured by code.

| #   | Claim                                                                                                   | Why it is flagged                                                                                     |
| --- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 1   | `SO_REUSEPORT` described without naming it                                                              | Deliberate at foundations level; is the hedge strong enough for a platform where the default differs? |
| 2   | A fast refusal means nothing was listening; a timeout means nothing answered                            | True of TCP RST versus a silent drop, but a _rejecting_ firewall also fails fast                      |
| 3   | Thread stack and context-switch cost left unquantified                                                  | The common "8 MB per thread" is virtual address space, not committed memory, and would mislead here   |
| 4   | fsync given as a comparison, not a figure                                                               | The real number spans orders of magnitude across device classes                                       |
| 5   | Group commit stated as "many" engines                                                                   | True of the major relational engines; the knobs differ                                                |
| 6   | Three cloud claims: egress asymmetry, cross-zone "low single-digit ms", cross-region "tens to hundreds" | Commercial behaviour that changes; no provider named, no price quoted                                 |
| 7   | Four-layer model taught over OSI                                                                        | A deliberate choice, not an oversight                                                                 |
| 8   | Private ranges in prose rather than CIDR                                                                | CIDR is not introduced yet, but the composition shows `/8`, `/12`, `/16` on screen unexplained        |

## b1-reading-a-diagram

Six claims, in full in `progress/b1-reading-a-diagram.md`. The first two are about this
repository rather than about distributed systems, and both are worth a decision rather than
just a check.

| #   | Claim                                                   | Why it is flagged                                                                                                                                                                                                   |
| --- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | "A bare arrow means somebody is waiting"                | A convention the lesson asserts and nothing enforces. `Arrow.dashed` exists in diagram-kit with no documented meaning and **no caller anywhere**. If the course adopts dashed-for-async, this paragraph must change |
| 2   | Edge pink has no shape of its own                       | It is a palette token and a `NODE_KINDS` member whose only use is one colour in a widget's cycle. The lesson says pink is "applied to whichever shape fits" because that is the truth of the code                   |
| 3   | Dashed versus solid `Region`, and the word "physically" | The gloss is the lesson's, not the primitive's                                                                                                                                                                      |
| 4   | The queueing-delay rule of thumb                        | M/M/1, stated with its assumptions inline; M/M/c is not mentioned                                                                                                                                                   |
| 5   | Fan-out tail arithmetic                                 | Assumes hop independence                                                                                                                                                                                            |
| 6   | Availability arithmetic                                 | Assumes independent failures, which is rarely true in practice                                                                                                                                                      |

## b2-first-system

Five claims, in full in `progress/b2-first-system.md`. The first is the one that matters most in
this whole file.

**Every performance figure in `add-a-cache` and `watch-it-fall-over` is an illustrative run, not
a measurement. No load test was executed.** Both lessons say so in prose, and the notes name the
exact sentences to harden if that should be stated more strongly. The arithmetic _inside_ those
illustrative runs was checked and is correct (Little's Law at 43 and 9,875 in flight; a 98/2
split averaging about 120 ms). A reader could still reasonably take the numbers as measured,
which is the risk.

| #   | Claim                                                                       | Why it is flagged                                                                                                                                  |
| --- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2   | "A database server's connection limit is often around a hundred by default" | PostgreSQL's `max_connections`, hedged — but it appears in the lesson, the composition _and_ a quiz answer                                         |
| 3   | "About 2,000 requests a second per instance" as a plausible capacity        | The spine of the load-test narrative; plausible, not measured                                                                                      |
| 4   | "Completed throughput falls past capacity"                                  | Stated more universally than it holds — a system that sheds load cleanly plateaus instead, and load shedding is not mentioned at foundations level |
| 5   | The p99 argument in `add-a-cache`                                           | Depends on the hit-rate assumption above                                                                                                           |

## consistent-hashing — the imbalance beat says four, the ring shows five

At 53.5s the narration is "But four random points do not cut a circle into four
equal arcs", and the ring on screen has had five nodes since the join beat at
41s. The claim is true of the four-node ring the viewer saw a minute earlier,
and the stats panel beside it is counting five.

Pre-existing — the scene showed five nodes before the compositions were reworked
too, so this is a script/diagram mismatch rather than a regression. Fixing it
means either re-cutting the beat to four nodes or rewording the cue, and the
reword is the cheaper of the two: "But random points do not cut a circle into
equal arcs." Needs someone to decide which.

## Prompt

A fleet-telemetry platform stores per-vehicle state in a leaderless store
across three regions, N = 6 with two replicas in each region.

Four access patterns share the cluster:

1. **Position pings** — 240,000 writes per second, one per vehicle every 4
   seconds, read only by a map view that tolerates several seconds of
   staleness.
2. **Driver assignment** — 900 writes per second. A dispatcher assigns a
   vehicle, and the driver's app reads its own assignment within a second. Two
   dispatchers must never both believe they hold the same vehicle.
3. **Geofence rules** — 40 writes a day, read by every vehicle's device on
   every ping; a stale rule means a vehicle is not alerted when it should be.
4. **Trip totals** — a running distance counter per vehicle, incremented on
   every ping, read by a billing job once a day.

Cross-region round trip is 86 ms; intra-region is 1.1 ms. Any one region is
expected to be unreachable for about 20 minutes a quarter. The team currently
runs `W = 2, R = 2` for everything with sloppy quorums enabled and
last-write-wins.

Choose R and W per pattern, say whether sloppy quorums stay on, and state what
each choice means for a user. Derive any number your argument needs.

## Rubric

### 1. Assumptions and derived numbers

- **0** — No assumptions; no arithmetic.
- **1** — States assumptions but chooses R and W without quantifying anything.
- **2** — States assumptions and derives the per-operation latency implied by each candidate setting from the quoted round trips, distinguishing a setting satisfiable inside one region from one that must cross.
- **3** — Also derives availability: for each proposed setting, how many replicas may be unreachable before the operation fails, and what losing a whole region therefore does to each of the four patterns.

### 2. Judging the current setting

- **0** — Keeps or changes `W = 2, R = 2` without analysis.
- **1** — Notes that 2 + 2 is not greater than 6 but draws no consequence.
- **2** — Shows that the current configuration makes no overlap guarantee at all on N = 6, and connects that to a specific user-visible failure in pattern 2: a driver reading an assignment that was acknowledged and not seeing it.
- **3** — Also recognises that the fault is not only the arithmetic: sloppy quorums would undermine the guarantee even at `W = 4, R = 3`, so both dials have to move together for pattern 2.

### 3. Per-pattern settings, justified by cost of being wrong

- **0** — One setting for everything.
- **1** — Differentiates the patterns without justifying the choices.
- **2** — Assigns a setting per pattern and justifies each from the cost of staleness: pings cheap and high-volume, geofence rules read-heavy and write-rare, assignment requiring read-your-writes.
- **3** — Also identifies that pattern 4 is a different problem entirely — a counter incremented concurrently is not fixed by any R and W, because last-write-wins loses increments — and proposes a representation that survives concurrent updates.

### 4. The exclusivity requirement

- **0** — Treats "two dispatchers must never both hold a vehicle" as satisfied by a quorum.
- **1** — Proposes a stronger quorum without arguing that it is sufficient.
- **2** — Argues explicitly that no choice of R and W gives mutual exclusion, because two concurrent writes can each reach a quorum, and proposes a mechanism that does — a compare-and-set with a version, a lease from a consensus store, or routing assignment through a single owner.
- **3** — Also says what that mechanism costs in the region-partition case, and which of "a dispatcher cannot assign" and "two dispatchers may both assign" the product is choosing.

### 5. Repair, operations and evidence

- **0** — No treatment of how replicas catch up or how the design is monitored.
- **1** — Mentions read repair or anti-entropy without connecting it to the patterns.
- **2** — Notes that read repair only helps keys that are read, identifies which pattern that leaves exposed, and names what is monitored — divergence between replicas, the rate of hinted writes, per-pattern read latency.
- **3** — Also gives the rollout order with a check at each step, and names the threshold at which a chosen setting would be reversed.

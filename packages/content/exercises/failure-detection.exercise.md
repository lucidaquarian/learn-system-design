## Prompt

A payments company runs 240 stateful nodes across three availability zones.
Each node owns a set of shards; a shard has one primary and two replicas. Three
mechanisms currently use the same failure signal:

- The **router** stops sending reads to a node it believes is down.
- The **shard manager** promotes a replica when it believes a primary is down.
- **Autoscaling** replaces a node it believes has been down for 60 seconds.

All three read a shared membership service that heartbeats every node every
second and marks a node down after 3 consecutive misses. Intra-zone round trip
is 0.6 ms; cross-zone is 1.4 ms. Nodes run a JVM with p99 pause of 180 ms and
observed maximum pause of 2.6 seconds under memory pressure.

Last month, a traffic spike caused 40 nodes to be marked down within 90
seconds; none had actually failed. The resulting promotions produced two shards
that briefly had two primaries.

Diagnose and redesign.

## Rubric

### 1. Reading the numbers

- **0** — Proposes a longer timeout with no arithmetic.
- **1** — Notes that the 3-second threshold is close to the observed pause.
- **2** — Shows the collision directly: a 2.6-second pause consumes two of the three permitted misses, so a pause plus one dropped heartbeat crosses the threshold, and argues that this is routine rather than exceptional under memory pressure.
- **3** — Also separates the components of the budget — network, scheduling, pause — and shows that the network contributions are negligible here, so the timeout is effectively a bet on the pause distribution alone.

### 2. The shared-signal fault

- **0** — Treats the problem as purely a tuning error.
- **1** — Suggests different timeouts without saying why.
- **2** — Identifies that three decisions with very different costs are reading one binary signal, and assigns each its own confidence requirement: routing cheap and reversible, promotion expensive and dangerous, replacement expensive and slow.
- **3** — Also proposes the structural fix — a detector that reports a suspicion level, with a per-consumer threshold — and gives a defensible starting threshold for each of the three with the reasoning behind it.

### 3. The double primary

- **0** — Treats two primaries as a consequence of the false positives alone.
- **1** — Notes that promotion should require more confidence.
- **2** — Argues that no detector threshold eliminates this, because the demoted primary does not know it was demoted, and proposes a mechanism that makes it safe anyway: a fencing token or epoch on every replica write, checked by the replicas.
- **3** — Also says what the replicas must do with an older epoch and what the demoted primary should do when rejected, and recognises that the check has to live at the replica rather than in the shard manager.

### 4. Preventing the cascade

- **0** — No treatment of the cascade.
- **1** — Suggests rate-limiting promotions.
- **2** — Proposes a bound on simultaneous action — a cap on concurrent promotions or replacements, or a circuit breaker that stops acting when the suspected fraction exceeds a threshold — and argues that beyond some fraction, the right inference is that the detector is wrong rather than the cluster.
- **3** — Also names that threshold with reasoning, and says what the system should do while the breaker is open, including who is paged and what the operator can see.

### 5. Evidence and validation

- **0** — No measurement plan.
- **1** — Proposes monitoring suspected nodes.
- **2** — Specifies the measurements that would have caught this before the incident: the distribution of heartbeat intervals under load rather than at rest, the false-positive rate, and the count of promotions where the old primary was later found healthy.
- **3** — Also proposes how the new thresholds are validated before they are trusted — a shadow detector running alongside, or a load test that reproduces the memory pressure — and names the condition under which the design would be revisited.

## Prompt

A payments company runs 240 stateless API instances across three availability
zones in one region. They need a control plane that holds:

- the shard map: which of 64 shards each of 18 database clusters owns, read on
  every request through an in-process cache, changed about 20 times a day;
- feature flags: 900 flags, read constantly, changed roughly 50 times a day;
- a per-merchant settlement lock, taken once per merchant per day, held for 30
  to 600 seconds, across 110,000 merchants, so about 1.3 takes per second at
  peak;
- idempotency records for payment attempts: 4,200 writes per second at peak,
  each read once within 60 seconds and retained for 24 hours.

The team's proposal is a five-node etcd cluster, one node in each of the three
zones and two in the largest, holding all four of these.

Inter-zone round trip is 0.9 ms; disk flush on these nodes is 1.2 ms at p50 and
14 ms at p99.

Evaluate the proposal and give the design you would run. State assumptions
before designing, and derive any number your argument depends on.

## Rubric

### 1. Assumptions and derived numbers

- **0** — No assumptions; no arithmetic.
- **1** — States assumptions but argues qualitatively that etcd is "too slow".
- **2** — States assumptions about read/write mix and derives the write rate the cluster would actually see, comparing it against a per-write cost built from the quoted round trip and flush figures.
- **3** — Also derives the tail: what a 14 ms p99 flush on any one majority member does to the p99 of a write, and how that propagates into the payment path's own latency budget.

### 2. Separating what consensus is for

- **0** — Accepts or rejects the whole proposal as one decision.
- **1** — Notes that some items are a worse fit than others without saying which or why.
- **2** — Splits the four workloads explicitly, keeps the shard map and flags in etcd on the grounds that they are small and rarely written, and moves the idempotency records out because 4,200 writes per second through one leader is the wrong shape entirely.
- **3** — Also argues the locks case on its merits rather than by analogy, recognising that a lock is the one item where the strong guarantee is the actual requirement and 1.3 takes per second is affordable.

### 3. Cluster shape and failure domains

- **0** — Does not discuss node placement or failure tolerance.
- **1** — Notes that five nodes tolerate two failures.
- **2** — Identifies the problem with three nodes in one zone: losing that zone takes three of five, leaving two, which is not a majority, so the control plane stops — but shows the arithmetic rather than asserting it, and says what a 2-2-1 layout would give instead.
- **3** — Also reasons about the write latency consequence of spanning zones at all, and states the condition under which a single-zone cluster with a slower cross-zone recovery would be the better trade.

### 4. The lock, done safely

- **0** — Treats "take a lock in etcd" as sufficient.
- **1** — Mentions a TTL or lease without saying what happens when it expires mid-work.
- **2** — Specifies lease plus fencing: the lock carries a monotonically increasing token, the settlement writer passes it to the resource it writes to, and the resource rejects anything with an older token — and says why TTL alone does not make a 600-second critical section safe.
- **3** — Also names the case where the settlement job is paused past its lease, describes exactly what the second holder and the resurrected first holder each do, and says which component is responsible for the rejection.

### 5. Reads, caching, and operating it

- **0** — No treatment of the read path or of operations.
- **1** — Mentions caching the shard map without saying what staleness that admits.
- **2** — Defines how 240 instances read without hammering the cluster — watches, or a cached copy with a bounded staleness — and states what an instance does with a stale shard map, plus the signals that would show the control plane failing.
- **3** — Also states the failure mode when the control plane is entirely unavailable: whether the data plane keeps serving from its last known map, for how long, and what deliberately stops working first.

## Prompt

A news publisher serves rendered article fragments from a 40-node cache cluster
built on a library that has been unmaintained for four years. It handles 240,000
reads a second at a 98.1% hit rate. Behind it, the rendering service can serve
6,000 requests a second before its p99 breaches the objective, and it reads from
a database shared with the editorial tools.

Three complications. Fragments are invalidated by an editorial event stream, at
a median of 400 invalidations a minute and bursts of 20,000 when a section front
is re-ordered. Roughly 8% of keys are regional variants that are read only from
one country. And the working set is about 30 million keys, of which perhaps 2
million account for 80% of reads.

The new cluster is a managed service with a different client library and a
different serialisation format. There is no maintenance window; the site is
busiest during the hours any cutover would otherwise happen.

Produce the plan. Cover what the numbers above constrain before any design
choice is made; how the new layer is warmed and at what rate; what is compared
while both layers run; how traffic moves and how each step is reversed; and the
ownership and on-call arrangement for the cutover and for the old cluster
afterwards.

## Rubric

### 1. Reading the constraint from the numbers

- **0** — Treats the cache as a performance layer, or plans a cutover without reference to origin capacity.
- **1** — Notes that a cold cache would be bad without quantifying it.
- **2** — Derives the miss stream from the hit rate (about 4,600 a second), compares it with the 6,000 ceiling, and states the maximum tolerable miss rate during the migration as a number.
- **3** — Also identifies that the origin shares a database with editorial tooling, so exceeding the ceiling damages a second system; and treats the invalidation burst of 20,000 as a load case that must be survivable at every step of the rollout, not only in steady state.

### 2. Warming

- **0** — Provisions the new cluster and shifts traffic to it.
- **1** — Warms the new layer but does not bound the rate.
- **2** — Warms by replaying live reads, states a fill budget in origin requests per second derived from spare capacity, enforces it as a rate limit, and estimates the resulting window.
- **3** — Also reasons about the 2-million-key head versus the 30-million-key tail, uses precomputation for the head only as an accelerator rather than a substitute, and says what the regional 8% implies for a warmer that replays traffic from one place.

### 3. Comparison while both layers run

- **0** — Compares nothing, or compares only latency.
- **1** — Checks that the new layer returns values.
- **2** — Compares serialised values byte for byte, compares hit rate on an identical key stream, and treats a plateau below the old layer's rate as a defect to diagnose before proceeding.
- **3** — Also tests miss behaviour under concurrency — that the new layer coalesces concurrent misses for one key — and names the specific risks created by a different client library and serialisation format, such as compression thresholds and type encodings.

### 4. The shift and its reversal

- **0** — Shifts by percentage of requests.
- **1** — Shifts gradually but does not say what the percentage is of.
- **2** — Shifts by key space so each key has one home at every step, defines the step sizes and the soak, and makes each step reversible by changing one value.
- **3** — Also states the abort threshold as a number agreed in advance with a duration, explains why reverting is cheap and redoing is not, and identifies turning off invalidation to the old layer as the irreversible step, with a date and an owner rather than being done as cleanup.

### 5. Ownership and the pager

- **0** — Leaves on-call unchanged, or does not mention it.
- **1** — Notes that the origin team should be informed.
- **2** — Puts both teams on the call for every step and its soak, with one named shift owner per step who may revert without escalation.
- **3** — Also makes the handover between steps explicit — current state, previous step's numbers, the threshold — and gives the old cluster a decommission date and an owner on the day the last step lands, noting that it is still receiving invalidations until then.

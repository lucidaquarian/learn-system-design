## Prompt

You own a session cache for a service with 30 million daily active users. It
runs on 12 memcached nodes holding roughly 400 GB in total, keyed by session id,
with a 30-minute TTL. Clients pick a node with `hash(session_id) % 12`. Cache
hit rate sits at 97%; on a miss the request rebuilds the session from Postgres,
which takes about 40 ms and which the database can sustain at roughly 8,000
rebuilds per second before latency degrades.

Traffic has grown and you need 16 nodes. A previous attempt to add capacity
during business hours took the database down for eleven minutes.

Design the move to 16 nodes. Cover, in this order: what happens today if you
simply change the modulus, the placement scheme you would move to and why, how
you cut over from the old scheme to the new one without a cold-cache period the
database cannot absorb, and how you would know during the cutover whether to
continue or roll back.

State your assumptions about request rate and key distribution before you
design anything. If you need a number the prompt does not give you, derive it
and show the derivation.

## Rubric

### 1. Sizing the blast radius

- **0** — No quantification; treats "the cache goes cold" as a qualitative risk.
- **1** — States that most keys move but does not connect it to database load.
- **2** — Derives the miss rate from the remap fraction (about 75% of keys move going from 12 to 16 under modulo) and compares the resulting rebuild rate against the 8,000/s the database can take.
- **3** — Also reasons about how the TTL and the arrival rate spread that load over time, and identifies the peak rather than the average as the thing that breaks.

### 2. Choice of placement scheme

- **0** — Keeps modulo hashing, or proposes a scheme without saying what it fixes.
- **1** — Names consistent hashing but does not say what it changes numerically.
- **2** — Chooses a hash ring, states that the remap fraction drops to roughly the new nodes' share (about 25% here), and sets a virtual-node count with a reason.
- **3** — Also names what the ring does not fix in this system — a hot session key, and the metadata cost of a large ring — and says why those are acceptable here.

### 3. Cutover mechanics

- **0** — Flips all clients to the new scheme at once.
- **1** — Proposes a staged rollout but does not say what a client does during the overlap.
- **2** — Specifies the read path during the overlap (for example: read new, fall back to old on a miss, write to new) and how the old scheme is eventually retired.
- **3** — Also handles the awkward cases: a client on the old scheme writing while another reads from the new one, and what happens if the rollout stalls halfway.

### 4. Protecting the database

- **0** — Does not consider the database during the cutover.
- **1** — Mentions rate limiting or a circuit breaker without a target number.
- **2** — Bounds concurrent rebuilds to something under the 8,000/s ceiling, with a named mechanism such as request coalescing on a miss.
- **3** — Also states what users experience when that bound is hit, and why that degradation is preferable to the alternative.

### 5. Deciding to continue or roll back

- **0** — No signals; the plan has no stopping condition.
- **1** — Names metrics to watch but no thresholds and no decision.
- **2** — Gives specific signals with thresholds (hit rate, rebuild rate, p99 latency) and a stated abort condition tied to them.
- **3** — Also says how long each stage soaks before proceeding, and confirms that rolling back is safe at every stage — or names the point of no return if it is not.

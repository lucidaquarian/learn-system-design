## Prompt

A collaborative document product is being rebuilt on a globally distributed
store with tunable consistency. Five pieces of data share the cluster:

1. **Document body** — edited by up to 30 people at once, latency-sensitive,
   merged with a CRDT.
2. **Document title** — edited rarely, shown in every list and in search
   results.
3. **Share permissions** — who may view or edit. Removing someone's access is
   a security operation.
4. **Workspace seat count** — the plan allows 50 seats; inviting a 51st must
   be refused.
5. **Comment threads** — appended constantly, read constantly, ordered within
   a thread.

Users are in three regions; cross-region round trip is 140 ms, intra-region is
2 ms. The business requires the editor to keep working through a regional
partition.

For each of the five, name the consistency model, name the session guarantees,
and state what happens during a partition. Justify every choice from what a
user would observe.

## Rubric

### 1. Framing the trade-off in this product's terms

- **0** — Picks models without reference to cost.
- **1** — Mentions latency and availability generically.
- **2** — Uses the quoted round trips to show what a linearizable operation costs here (a cross-region quorum, so roughly 140 ms and above) against an intra-region read, and ties that to the editor's latency budget.
- **3** — Also states the partition requirement as a constraint that eliminates certain models for certain items before any other analysis, rather than treating it as one consideration among several.

### 2. Per-item model choices

- **0** — One model for everything.
- **1** — Differentiates some items without justification.
- **2** — Assigns a model per item with a user-observable justification for each: the body and comments eventual or causal, the title eventual with monotonic reads, permissions and seat count stronger.
- **3** — Also distinguishes the two strong items from each other — permission revocation is a security property with a staleness budget, while seat count is a hard invariant needing a single point of decision — and does not conflate them.

### 3. Session guarantees as the cheap layer

- **0** — Does not use session guarantees.
- **1** — Names them without applying them to specific items.
- **2** — Applies the right guarantee to the right item: read-your-writes on the title and on comments so an author sees their own change, monotonic reads so a comment does not vanish between loads, and explains that neither requires a cross-region round trip.
- **3** — Also says how each is implemented here — sticky routing to a replica, or carrying a version with the request — and what happens to the guarantee when that replica fails mid-session.

### 4. The invariant that no model fixes

- **0** — Treats the seat limit as a consistency setting.
- **1** — Says the seat count needs strong consistency.
- **2** — Argues that an invariant across two concurrent requests needs a single decision point, not a stronger read model, and proposes one — a linearizable compare-and-set, a lease, or routing seat changes to one region.
- **3** — Also faces the conflict with the partition requirement directly: the chosen mechanism will refuse invites on the minority side, and says why that is acceptable here when refusing edits would not be.

### 5. Partition behaviour, stated per item, and its product consequences

- **0** — No partition analysis.
- **1** — States behaviour for the cluster as a whole.
- **2** — States per item what the minority side does, and identifies the permissions case as the one where continuing to serve is a security decision rather than a convenience — a revoked user keeps access until the partition heals.
- **3** — Also gives the staleness bound the business should be asked to accept for revocation, and proposes a mitigation that does not require linearizability — short-lived access tokens, so the bound is the token lifetime rather than the partition's duration.

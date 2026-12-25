## Prompt

A games company runs player inventories — the items a player owns — for 60
million monthly players across five regions. Today they sit in a single
regional Postgres cluster with read replicas, and the service has had three
incidents in a year where a regional network event made inventories
unreadable for 20 to 40 minutes.

The requirements, as the company states them:

1. An inventory read must succeed from the player's own region even when that
   region is cut off from the others. Reads peak at 400,000 per second
   globally, and the p99 budget is 15 ms within a region.
2. Writes — crafting, trading, opening a loot box — peak at 70,000 per second
   globally. A write must succeed during a regional cut-off.
3. The median inventory is 240 items at roughly 180 bytes each. The 99th
   percentile is 6,000 items. A handful of accounts hold over 100,000.
4. Trading moves an item from one player to another. The company says this
   "obviously" has to be atomic.
5. Duplicating an item is the most expensive bug the company has: it damages
   the in-game economy and takes weeks of manual repair.

They have decided to build on a Dynamo-style store with a hash ring, tunable
R and W, and vector clocks.

Evaluate that decision and give the design you would run. State your
assumptions before designing, and derive any number the argument depends on
that the prompt does not supply.

## Rubric

### 1. Assumptions and derived numbers

- **0** — No assumptions stated; no arithmetic anywhere.
- **1** — States assumptions but the design rests on figures that are never computed.
- **2** — States assumptions about regional split, read/write mix and growth, and derives what the argument needs — per-region request rate, bytes of live data, physical write rate at the chosen N.
- **3** — Also derives what the largest inventories imply for a single key: the bytes moved on every read and write of a 100,000-item inventory, and uses that figure to force a decision about the value's shape rather than leaving it as a footnote.

### 2. Tunable consistency, chosen per operation

- **0** — Picks one R and W pair for the whole system, or copies a default without reasoning.
- **1** — Chooses a quorum and checks R + W > N, but applies it uniformly to every request.
- **2** — Sets R and W per operation against the stated requirements, shows the arithmetic for each, and states plainly which requests are permitted to see stale data and what the player sees when they do.
- **3** — Also reasons about the regional case explicitly: what N, R and W mean when replicas span regions, why a cross-region quorum cannot meet the 15 ms budget, and what therefore has to be regional.

### 3. Conflict resolution and the value's shape

- **0** — Says "vector clocks" with no account of what merges the siblings.
- **1** — Describes vector clocks correctly but leaves the merge to "the application" without saying what it does.
- **2** — Gives the concrete merge rule for an inventory, shows that it is associative and idempotent (or says why it is not), and handles the delete case with tombstones rather than absence.
- **3** — Also bounds the failure mode: caps sibling count and clock length, says what happens when the cap is hit, and names the monitoring that would show siblings accumulating before a player notices.

### 4. The requirement that does not fit

- **0** — Accepts "trading must be atomic" and asserts the store provides it.
- **1** — Notes that cross-key atomicity is not available here, with no alternative.
- **2** — Identifies trading as the operation that does not belong in an available store, and proposes a mechanism that does not require it — a coordinated path for trades alone, a saga with compensation, or a single-key representation of the trade — and says what that costs in latency and availability.
- **3** — Also addresses requirement 5 directly: shows why the chosen trade mechanism cannot duplicate an item even under a partition and a retry, rather than asserting that it will not.

### 5. Operating it, and the failure story

- **0** — An end state with no migration path and no account of failure.
- **1** — Mentions migration from Postgres and some repair mechanism, without sequence or signals.
- **2** — Gives an ordered migration with checkpoints and a rollback, and explains hinted handoff, read repair and anti-entropy in terms of which failure each one covers and how long each takes to converge.
- **3** — Also names the metrics that would show the design failing — sibling counts, hint queue depth, anti-entropy lag, stale-read rate — with thresholds, and states the condition under which they would move a class of data off this store entirely.

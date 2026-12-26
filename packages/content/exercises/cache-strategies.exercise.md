## Prompt

You are the engineer on call for a multiplayer game's backend. Four kinds of
data sit behind one Redis cluster and one Postgres primary:

- **Player profile** — name, avatar, settings. Read on every screen, roughly
  90,000 reads a second. Written when a player edits it, a few hundred times a
  minute across the whole population.
- **Match result** — written once at the end of each match, about 4,000 writes a
  second. Read back by the two players immediately afterwards, and by nobody
  else thereafter.
- **Session heartbeat** — a last-seen timestamp per online player, written every
  5 seconds per player, 200,000 writes a second at peak. Read by the friends
  list, about 8,000 reads a second. Nobody notices if it is 30 seconds out of
  date, and nobody cares if the last few seconds are lost in a crash.
- **Currency balance** — the player's premium currency. Read on every store
  page, about 2,000 reads a second. Written on purchase and on spend, about 200
  writes a second. A balance that is wrong is a support ticket, and a balance
  that is *lost* is a refund.

Choose a caching strategy for each of the four, and justify each choice from the
read/write ratio and from what a failure costs. For every choice, state what
happens when (a) the Redis cluster is unreachable for five minutes and (b) a
single Redis node is terminated without warning.

State your assumptions before you design. If you need a number the prompt does
not give you, derive it and show the derivation.

## Rubric

### 1. Reasoning from the read/write ratio

- **0** — Applies one strategy to all four, or chooses without reference to the numbers.
- **1** — Varies the strategy by data type but justifies it only qualitatively.
- **2** — Uses each item's ratio explicitly: profiles are read-dominated, heartbeats are write-dominated on repeating keys, match results are write-once-read-twice, and balances are modest in both directions.
- **3** — Also notes where the ratio alone does not decide — the balance is read-heavy but its strategy is set by the cost of being wrong, not by the ratio.

### 2. Durability, named per choice

- **0** — Does not distinguish losing a write from serving a stale value.
- **1** — Mentions that write-back is riskier without saying what is lost.
- **2** — States that write-back is the only choice that can lose an acknowledged write, picks it for heartbeats on the explicit ground that the prompt says losing a few seconds is acceptable, and rejects it for currency balances.
- **3** — Also addresses the second write in write-through — what the system does when the cache write succeeds and the origin write does not — rather than treating "two writes" as atomic.

### 3. Handling the write-once data

- **0** — Caches match results on write with no argument.
- **1** — Notices that match results are rarely read but does not act on it.
- **2** — Recognises that the two players read the result immediately, and makes a defensible choice between write-through with a short expiry and write-around, naming the eviction cost of the alternative.
- **3** — Also quantifies the pressure: 4,000 writes a second entering the cache against a working set dominated by 90,000 profile reads a second, and says what that does to the profile hit rate.

### 4. Both failure cases, separately

- **0** — Treats "Redis is down" as one scenario, or does not consider it.
- **1** — Covers total unavailability but not the loss of a single node.
- **2** — Distinguishes them: a full outage falls through to Postgres for cache-aside paths and has no path at all for read-through, while one node lost takes its share of the keyspace and its unflushed write-back buffer with it.
- **3** — Also checks whether Postgres can carry the load it would inherit (adding the profile, result and balance read rates against a stated database capacity) and says what degrades first if it cannot.

### 5. The recommendation, and its reversal

- **0** — No clear recommendation, or four choices with no summary.
- **1** — States four choices without saying which is riskiest.
- **2** — Leads with the four choices in one table or list, naming for each the failure it accepts, and identifies which single choice would be revisited first.
- **3** — Also gives the signal that would trigger that revisit — a measured hit rate, an eviction rate, a flush backlog or a support-ticket count — so the decision is monitored rather than assumed.

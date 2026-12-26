## Prompt

You run the order service for a retailer. One Postgres leader handles 1,400
writes and 11,000 reads per second at peak. There are three replicas: two in
the same availability zone as the leader, one in a second region 70 ms away.
Replication is asynchronous. Reads are load-balanced across all three replicas;
writes go to the leader.

Two incidents happened last quarter.

In the first, the leader's host failed. Failover took 4 minutes, and
reconciliation afterwards found 38 orders that customers had been shown a
confirmation page for and that did not exist in the database.

In the second, a bulk catalogue import pushed the write rate to 6,000 per
second for twenty minutes. Replication lag on the in-zone replicas reached 90
seconds. Support was flooded with "my order disappeared" tickets, and the
checkout flow — which writes an order and then reads it back to render the
confirmation — failed for about a third of customers.

Design the replication setup you would run, and the changes to the application
that go with it. Cover both incidents explicitly. State your assumptions and
derive any number you rely on that the prompt does not give.

## Rubric

### 1. Framing the two incidents as one decision

- **0** — Treats the two incidents as unrelated bugs.
- **1** — Addresses both but does not connect them to the replication mode.
- **2** — Identifies that both follow from asynchronous replication plus unconditional reads from replicas, and states what each incident cost.
- **3** — Also quantifies the lost-write exposure — for example, what 1,400 writes per second implies about how many writes sit unreplicated at any instant — and uses that number to argue for a target.

### 2. Choosing what the acknowledgement waits for

- **0** — Keeps asynchronous replication, or proposes "synchronous" with no qualification.
- **1** — Proposes a change of mode without saying which replicas are in the synchronous set.
- **2** — Chooses a specific mode, names which replicas must acknowledge, excludes the cross-region replica from that set with a reason, and states the expected effect on commit latency.
- **3** — Also says what happens when a synchronous replica becomes unavailable — whether writes stall or the system degrades to asynchronous — and which of those this business should prefer.

### 3. Fixing the read path

- **0** — Leaves reads load-balanced across all replicas.
- **1** — Proposes reading from the leader without bounding the extra load.
- **2** — Supplies read-your-writes for the checkout path specifically — leader reads after a write, session pinning, or waiting on a log position — and leaves the rest of the read traffic on replicas, with an estimate of the leader load added.
- **3** — Also handles monotonic reads across two replicas with different lag, and names a read that is safe to serve stale and should stay that way.

### 4. Lag as an operational signal

- **0** — No monitoring or thresholds.
- **1** — Says to monitor lag without thresholds or actions.
- **2** — Sets a lag threshold with an action attached — remove a replica from the read pool above it, throttle the bulk import, alert — and says how a bulk import should be run differently.
- **3** — Also states how lag behaves once writes outrun replay (it does not recover until the write rate drops) and designs the import's rate limit around that.

### 5. The failover itself

- **0** — Treats failover as automatic and complete.
- **1** — Mentions promoting a replica but not which one or what is lost.
- **2** — Specifies the detection timeout and the trade it makes, the rule for choosing a successor, how clients are redirected, and what happens to the old leader when it returns.
- **3** — Also states the target recovery time and the acceptable number of lost acknowledged writes as explicit numbers, and shows that the proposed configuration meets them.

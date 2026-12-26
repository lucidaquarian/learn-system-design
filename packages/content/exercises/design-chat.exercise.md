## Prompt

A workplace messaging product has 8 million daily active users across 60,000
customer organisations, with 3.5 million concurrently connected at peak. Users
send 1.1 billion messages a day. Conversation sizes are extremely uneven: the
median channel has 9 members, the 99th percentile has 180, and 40 channels —
all company-wide announcement channels at large customers — have more than
40,000 members each.

Three problems are on the table.

1. Deploys of the connection tier take 25 minutes because the team rolls one
   machine at a time, having learned that faster rollouts cause a 90-second
   period where message delivery latency exceeds ten seconds.
2. Mobile users on poor connections report their colleagues' presence
   indicators "flickering", and the presence service is now the single largest
   consumer of internal bandwidth — larger than message delivery.
3. A customer wants message history retained for seven years for compliance,
   searchable, and wants an export of any one user's messages within 24 hours of
   a legal request.

Give the design you would run. Derive the figures your argument needs, state
your assumptions, and be explicit about what you are not designing.

## Rubric

### 1. Sizing the two tiers

- **0** — One tier, or no numbers.
- **1** — Separates connection and message tiers but sizes both by message rate.
- **2** — Sizes the connection tier by concurrent sockets with a stated per-server ceiling and a reason for it, sizes the message tier by writes and storage, and states the seven-year storage figure derived from 1.1 billion messages a day.
- **3** — Also shows that the two tiers' sizing drivers are independent, and uses that to argue for their separate deployment and scaling — including what each tier does when the other is degraded.

### 2. The deploy problem

- **0** — Proposes deploying less often, or accepts the 25 minutes.
- **1** — Identifies the reconnect wave without a mechanism to control it.
- **2** — Names the synchronised reconnect as the cause, proposes connection draining with a bounded rate, jittered client backoff, and a registry whose entries expire rather than requiring deletion — and states the target reconnect rate the fleet can absorb.
- **3** — Also derives that rate from the numbers: how many sockets one machine holds, how many machines can be drained concurrently, and what the registry write rate becomes during a drain, with the figure that bounds the rollout.

### 3. Fan-out across a 4,000-fold range of channel sizes

- **0** — One fan-out model for all channels.
- **1** — Notes that large channels are different without a threshold or a mechanism.
- **2** — Eager delivery below an explicit threshold, write-once-and-notify above it, with the threshold stored in configuration and a statement that both paths must produce identical results because channels cross the threshold while in use.
- **3** — Also handles the hot-conversation consequence: a 40,000-member announcement channel is one shard assigning one sequence, so says what is relaxed — batched assignment, sub-streams, or a stated serialisation ceiling — and what guarantee is given up.

### 4. Presence

- **0** — Keeps broadcasting to the full contact list.
- **1** — Adds debouncing only.
- **2** — Derives presence from the connection heartbeat, debounces the offline transition with a stated interval, and scopes publication to conversations the client currently has open — with an argument for why that converts the cost from the contact-list size to the open-conversation count.
- **3** — Also quantifies the before and after for the flapping mobile case, and says what the user-visible behaviour becomes — including that a debounced offline means presence is deliberately slightly wrong, and why that is the right trade.

### 5. Retention, search and export

- **0** — Treats seven-year history as the same store as live messages.
- **1** — Proposes archiving without addressing the read paths.
- **2** — Tiers storage by age with the live conversation range kept hot, puts search in a separate index rather than on the message store, and designs the per-user export as an offline job against the archive rather than a query on the serving path.
- **3** — Also notices that the message store is partitioned by conversation while the legal export is by user, names that mismatch explicitly, and gives the mechanism that resolves it — a per-user index, or an offline scan with a stated runtime against the 24-hour commitment.

## Prompt

A marketplace runs a monolith on Postgres. When a seller marks an item as
shipped, the handler updates the order row and then publishes `OrderShipped`
to SNS. Six services consume it: buyer notification, seller payout, carrier
tracking, fraud scoring, the search index, and the analytics warehouse.

Reported symptoms, over a quarter:

- About 15 orders a week reach "shipped" with no notification sent and no
  payout queued.
- During one incident, a deploy rolled while 400 orders were being marked
  shipped; afterwards the team could not tell which had published.
- Payout has twice paid a seller twice for one order, both times shortly after
  a deploy.

The orders table takes 1,800 writes per second at peak. The team wants to adopt
the transactional outbox. The warehouse team separately wants raw row changes
for every table, not domain events.

Design the migration, and say what each consumer must change.

## Rubric

### 1. Naming the two distinct defects

- **0** — Treats all three symptoms as one bug.
- **1** — Identifies the dual write as the cause of the missing events.
- **2** — Separates them: the missing notifications and payouts are the dual write losing events on crash, while the double payout is a *consumer* that is not idempotent, which the outbox does not fix and will make more frequent.
- **3** — Also explains why adopting the outbox alone would make the double-payout symptom worse rather than better, since at-least-once redelivery is now a routine event rather than a rare one.

### 2. Schema, relay and failure ordering

- **0** — Proposes an outbox without specifying how it is drained.
- **1** — Gives a table and a polling relay without stating the order of publish and mark.
- **2** — Specifies the table, a relay claiming rows with `SKIP LOCKED`, and publish-before-mark with the explicit reason: a crash in between redelivers, and the opposite order loses the event.
- **3** — Also addresses what happens if the relay is down for an extended period — the backlog, the delivery delay it implies for each consumer, and whether any of the six consumers has a deadline that makes that unacceptable.

### 3. Throughput and table maintenance at 1,800 writes per second

- **0** — No treatment of the cost.
- **1** — Notes that write volume increases.
- **2** — Quantifies it: an extra insert per shipped order plus an update to mark it, and recognises that the table behaves as a queue so dead rows accumulate and autovacuum falls behind. Proposes deletion on a schedule or daily partitions dropped whole.
- **3** — Also distinguishes the 1,800 writes per second on the orders table from the much lower rate of shipment events, and uses that distinction to size the outbox honestly rather than assuming the worst case.

### 4. Consumer-side obligations

- **0** — Treats the outbox as removing the need for consumer changes.
- **1** — Says consumers should be idempotent without saying how.
- **2** — Specifies the deduplication key — the outbox row id, carried as the message id — and what each consumer stores to use it, and identifies payout as the one where a duplicate is financially material rather than merely wasteful.
- **3** — Also distinguishes the consumers whose operations are naturally idempotent (search index, carrier tracking) from those that need an explicit record, and gives a retention period for the deduplication record with a reason.

### 5. Migration, cutover and the warehouse requirement

- **0** — A single switchover with no verification.
- **1** — Proposes running both paths without saying how the old one is retired.
- **2** — Gives a staged cutover: write to the outbox alongside the existing publish, compare what each produces, then stop the direct publish — and names the comparison that justifies the switch.
- **3** — Also resolves the warehouse requirement without compromising the design, recognising that CDC on the base tables and an outbox for domain events can coexist, and says which consumers belong on which, and why publishing row changes to the six event consumers would be the wrong answer.

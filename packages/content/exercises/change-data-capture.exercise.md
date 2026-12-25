## Prompt

A retailer's `orders` service owns a Postgres database with `orders`,
`order_lines`, `customers` and `addresses`. Four consumers want to know about
changes:

1. **The warehouse team** wants every table replicated into the analytics
   lakehouse, within 15 minutes, including deletes, for reporting that must
   reconcile to the penny.
2. **The search team** wants the product-facing order history index updated
   within a few seconds.
3. **The loyalty service** wants to award points when an order is *delivered* —
   not when any column of the order changes.
4. **The finance team** wants a nightly extract of yesterday's completed orders
   and is happy with a file.

Today the orders service does a dual write: it commits the transaction and then
publishes `order.changed` to a broker, and on-call has twice reconciled rows
that consumers never heard about.

Design how each consumer is fed. Say which use CDC, which use an outbox, and
which need neither, how the dual write is removed, how each consumer is brought
up to date on day one, and what happens the next time a column is renamed.

State your assumptions before you design. If you need a number the prompt does
not give you, derive it and show the derivation.

## Rubric

### 1. Diagnosing the dual write

- **0** — Proposes more retries or a transactional broker client.
- **1** — Identifies the missing atomicity without naming both failure directions.
- **2** — States that there is no transaction spanning the database and the broker, enumerates both bad outcomes — a committed change nobody hears about, and a published event whose transaction rolled back — and explains why retry cannot distinguish them.
- **3** — Also identifies which direction produced the two reconciliations on-call performed, and what evidence in the data would tell them apart.

### 2. Matching each consumer to a mechanism

- **0** — One mechanism for all four.
- **1** — Varies the mechanism without connecting it to what each consumer wants.
- **2** — Separates data consumers from event consumers: CDC for the lakehouse and the search index because they want rows, an outbox event for loyalty because "delivered" is a domain fact no row diff expresses, and a plain scheduled query for finance because a nightly file needs no streaming at all.
- **3** — Also justifies not using CDC for loyalty on the specific risk — a status column changed by a migration or a support tool would award points — and notes that finance's requirement is the one place polling is unambiguously correct.

### 3. Backfill and day one

- **0** — No backfill, or assumes the log contains history.
- **1** — Mentions a backfill without the handover.
- **2** — Specifies reading the tables directly and then switching to the log, and requires consumers to upsert by primary key so that rows changed during the snapshot converge rather than duplicate.
- **3** — Also sizes it: the snapshot's load on the primary, whether to take it from a replica, and what the 15-minute freshness target implies about when the switchover must complete.

### 4. Schema changes as an interface problem

- **0** — Treats renaming a column as an internal matter.
- **1** — Notes that renames break consumers.
- **2** — Recognises that CDC has made the table an interface: additive changes are safe, renames and retypes break consumers at deploy time, and the failure lands on a team that did not do the deploy. Proposes a concrete control — a review requirement, a schema registry, or a projection layer between the log and the published topics.
- **3** — Also contrasts this with the outbox path, where the event contract is explicit and the internal schema stays private, and uses that to argue which tables should be captured at all.

### 5. Ordering, idempotency and verification

- **0** — Ignores ordering and duplicates.
- **1** — Mentions at-least-once without acting on it.
- **2** — Keys `orders` and `order_lines` so related changes keep their order, or makes the consumer tolerate a line arriving before its order, and uses the log position as the deduplication key.
- **3** — Also states how the pipeline is verified: a row-count and checksum reconciliation between source and lakehouse, connector lag measured in log position rather than wall clock, and what reading would mean the stream had silently stopped.

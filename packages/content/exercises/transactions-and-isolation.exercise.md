## Prompt

A ticketing platform sells seats for events. The schema has `seats` (one row
per seat, with `status` and `held_by`), `holds` (a temporary claim with an
expiry), and `orders`.

Three invariants must hold.

1. A seat is sold at most once.
2. An event with `max_tickets_per_buyer = 4` never sells a fifth ticket to the
   same buyer.
3. An order's total equals the sum of its seat prices at the moment of sale.

The service runs on Postgres at the default isolation level. Checkout does, in
one transaction: read the seat rows, verify each is free, count the buyer's
existing tickets for the event, verify the limit, insert the order, and update
the seats.

During a high-demand sale the team sees three defects: two buyers charged for
the same seat, several buyers holding six tickets, and a handful of orders
whose totals do not match their seats.

For each invariant, name the anomaly that broke it and give the mechanism you
would use to restore it. Then say what the whole checkout path should look
like.

## Rubric

### 1. Naming the anomalies correctly

- **0** — Attributes the defects to bugs or to "race conditions" with no further analysis.
- **1** — Identifies one of the three correctly.
- **2** — Identifies the double-sale as a lost update or a failed uniqueness check on the seat row, and the ticket-limit breach as write skew — two transactions each counting three existing tickets, each inserting a different order row, with nothing to conflict on.
- **3** — Also distinguishes the pricing defect, which is a non-repeatable or phantom read of the price rows rather than a write conflict, and says why the default level permits each one.

### 2. The isolation level decision

- **0** — Proposes serializable for everything, or does not consider isolation.
- **1** — Names a level without saying what it buys for which invariant.
- **2** — States what Postgres's read committed does and does not prevent here, and either justifies raising the level for the checkout transaction specifically or justifies keeping it and handling conflicts explicitly.
- **3** — Also states the operational consequence of the choice — serialization failures that the application must retry, or lock waits during the sale peak — and says how the service handles it.

### 3. Mechanisms per invariant

- **0** — One blanket mechanism applied everywhere.
- **1** — Proposes locking without saying what is locked or in what order.
- **2** — Gives a specific mechanism per invariant: a row lock or a conditional update for the seat, something that materialises the per-buyer count so the two transactions conflict, and a price read that is stable for the life of the transaction.
- **3** — Also explains why a per-buyer counter row or a unique constraint on `(event_id, buyer_id, ordinal)` converts write skew into an ordinary conflict the database can see, and notes the deadlock risk of multi-seat locking and how lock ordering avoids it.

### 4. Keeping the transaction short

- **0** — Leaves payment or other external calls inside the transaction.
- **1** — Mentions that transactions should be short.
- **2** — Moves the payment authorisation outside the database transaction and describes the resulting sequence — hold, authorise, commit — including what happens if the process dies between steps.
- **3** — Also handles the expiry of abandoned holds and states what a buyer sees when their hold expires mid-payment.

### 5. Verification

- **0** — Asserts the fix works.
- **1** — Proposes manual testing.
- **2** — Describes a concurrency test that would reproduce each defect before the fix and fail to reproduce it after, and names a continuous check — such as a query for seats with more than one order — that would catch a regression in production.
- **3** — Also gives the metrics to watch during a sale (serialization failures, lock wait time, retry rate) and the threshold at which the design would be revisited.

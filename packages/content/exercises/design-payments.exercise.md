## Prompt

A ticketing company sells 400,000 tickets a day across 9,000 events. The flow
has four parts that cannot be made atomic: a seat is held, a card is
authorised, the seat is confirmed and the ticket is issued to the buyer's
phone. Authorisation happens at purchase; capture happens on the morning of the
event, which may be eight months later.

Three live problems.

1. During a high-demand on-sale, the provider's response times go from 300 ms
   to 25 seconds. The service's 10-second timeout fires, it retries, and last
   month this produced 1,900 customers charged twice in forty minutes.
2. Finance cannot explain a 0.3% discrepancy between the provider's monthly
   statement and the company's revenue figure. Nobody can reproduce how the
   revenue figure is computed, because it is a column updated by the
   application.
3. Event organisers can refund individual tickets, and partial refunds of
   multi-ticket orders have twice produced a negative amount owed to the
   customer, which the system paid out.

Design the payment system. Defend your availability stance explicitly, and be
specific about what happens when an outcome is unknown.

## Rubric

### 1. Correctness over availability, defended

- **0** — Treats payments as an ordinary high-availability service.
- **1** — States that correctness matters without a consequence.
- **2** — States the stance and names what it costs: during a provider outage, new purchases are declined cleanly rather than queued optimistically, and the design says what the customer is told.
- **3** — Also quantifies the trade against the business — an order declined against a double charge, a chargeback and a support case — and identifies which operations may still be served during an outage (viewing history, issuing already-paid tickets) rather than failing everything.

### 2. The double-charge incident

- **0** — Increases the timeout.
- **1** — Adds an idempotency key at the service boundary only.
- **2** — Carries one key from the client through the service to the provider, stores it durably before acting, returns the stored result on a repeat, and states explicitly that a timeout leaves an indeterminate outcome rather than a failure.
- **3** — Also says what the system does with an indeterminate attempt: how it is represented, when it is retried, what the customer is shown while it is unresolved, and how it is closed out — and adds a circuit breaker so a slow provider does not accumulate thousands of unknowns.

### 3. The unexplainable revenue figure

- **0** — Proposes an audit of the column.
- **1** — Adds logging around the updates.
- **2** — Replaces the column with a double-entry ledger of immutable entries, derives revenue from the entries, and explains that any materialised figure is a checkpoint rather than a source of truth.
- **3** — Also gives the invariant check (entries sum to zero), proposes a recompute-and-compare against any checkpoint with an alert on difference, and says how the historical 0.3% is investigated rather than simply overwritten.

### 4. Eight months between authorisation and capture

- **0** — Treats authorisation and capture as one step.
- **1** — Separates them without addressing the gap.
- **2** — Models the flow as a saga with compensations per step, recognises that an authorisation hold expires long before the event, and proposes a concrete mechanism for the gap — re-authorisation, a stored instrument, or capture at purchase with a stated refund policy — with the trade-off named.
- **3** — Also orders the steps so the irreversible one is last, and says what happens when re-authorisation fails the week of the event: who is told, when, and what the ledger records.

### 5. Refunds, partial refunds and the negative payout

- **0** — Adds a check that the amount is positive.
- **1** — Validates refunds against the original amount.
- **2** — Treats a refund as new ledger entries against the order's existing entries, derives the refundable remainder from those entries rather than from a stored field, and makes over-refunding impossible by construction rather than by validation.
- **3** — Also covers the paths that produced the bug — concurrent partial refunds on one order, a refund racing a chargeback — and names the reconciliation check that would have caught the negative payout before it was paid.

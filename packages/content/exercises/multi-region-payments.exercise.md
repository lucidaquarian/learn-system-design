## Prompt

A payments platform runs entirely in one European region. It authorises card
payments for 60,000 merchants, holds balances for merchant payout accounts in a
double-entry ledger, and settles to bank accounts nightly. Peak is 3,000
authorisations per second; the authorisation path has a 400 ms budget end to
end, of which the card networks already take 250 ms.

The company is opening in North America and in two Asian markets. One of the
Asian markets requires that card and bank account data for its residents is
stored and processed inside the country. Cross-border payments — a payer in one
market, a merchant homed in another — are expected to be about 8% of volume.

The ledger must balance. No payment may be charged twice, and none may be
accepted and then lost. Availability targets may be renegotiated; correctness
may not.

Design the multi-region arrangement. Cover how you classify data and what test
sorts it; where writes happen for a given account and why; what a cross-border
payment does when one of its steps fails; how a regional failover happens
without a double charge or a split brain; and who is paged for what across the
four markets.

## Rubric

### 1. Classifying the data

- **0** — Treats the system as one replicated database, or does not distinguish categories of data.
- **1** — Separates "personal data" from "everything else" without a test for the boundary.
- **2** — Sorts data into data confined to one country, data needing exactly one writer, and data that may lag — using a stated test such as what breaks if two regions disagree for thirty seconds — and places balances, holds and idempotency keys in the single-writer category.
- **3** — Also resolves the apparent conflict between residency and a single ledger by separating instrument data from money movement, so that the vault is regional and the ledger entry carries an opaque token; and notes that which fields are in scope is a legal question that changes, while the split itself is the design.

### 2. Where writes happen

- **0** — Proposes symmetric active-active writes to a shared ledger.
- **1** — Proposes a single primary region for everything, with no account-level reasoning and no account for the latency cost in distant markets.
- **2** — Gives each account a home region, executes writes there wherever the request arrives, and states what the forwarding costs on the authorisation budget given that the card networks already consume most of it.
- **3** — Also explains why the usual rescues fail for this workload — last-write-wins discards a real payment, merge semantics cannot enforce a precondition, a cross-region transaction is correct but puts a coordinator on every payment — and says which reads may be served locally and with what stated staleness.

### 3. Cross-border payments

- **0** — Assumes a transaction can span both ledgers.
- **1** — Mentions a saga or a sequence of steps without compensations.
- **2** — Describes a sequence of local commits with a defined compensating action for each, makes each step idempotent, and keeps compensations on a durable queue that does not give up.
- **3** — Also handles the case where a compensation itself fails, treats compensations as new ledger entries rather than deletions, and defines an explicit indeterminate state for a step whose outcome is unknown, resolved by reconciliation with the counterparty rather than by assuming success or failure.

### 4. Failover without a double charge

- **0** — Fails over on a health-check timeout with no arbitration, or does not address failover.
- **1** — Describes a failover procedure without saying what data moves with it.
- **2** — Defines the failover unit as everything that must move together — ledger, idempotency keys, outbox, in-flight saga state — and replicates it synchronously within the unit so that a failover loses nothing.
- **3** — Also prevents two regions from believing they are home, using a lease arbitrated by something that cannot elect two winners and a token that rises on every handover and is checked at the storage layer; and where that machinery is absent, makes failover a human decision with a runbook rather than an automatic one, saying plainly that automatic failover without fencing chooses availability over correctness.

### 5. Ownership and the pager

- **0** — Does not address ownership, or assigns the ledger to whichever region is awake.
- **1** — Proposes a single global rota for everything, or a central operations team with engineering escalated only in business hours.
- **2** — Gives each region its own surfaces and its own local-hours rotation, and keeps the ledger as one system with one owning team.
- **3** — Also places the authority to fail over solely with the ledger team and says why, gives regional teams a written escalation path with a target response time, and argues a position on the size of the ledger rotation — wide enough to cover the clock, small enough that the people in it have made this decision before.

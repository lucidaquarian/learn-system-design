## Prompt

A logistics company runs a single Rails application of roughly 400,000 lines
against one Postgres database with 310 tables. Five teams work in it.

- **Quoting** — prices a shipment. 3,000 requests per minute, p95 180 ms.
  Reads tariff tables, customer contracts and historical shipment data.
- **Booking** — creates a shipment. 240 requests per minute. Writes
  `shipments`, `shipment_legs`, `customer_balance` and `audit_events` in one
  transaction.
- **Tracking** — ingests 48,000 scan events per minute from handheld devices
  and serves a public tracking page at 22,000 requests per minute. This is 80%
  of the system's total load and 100% of its growth.
- **Invoicing** — runs nightly, reads `shipments` and `customer_contracts`,
  writes `invoices`. Owned by one engineer.
- **Admin** — internal tooling, 40 requests per minute, touches every table.

The current pain, in the team's own words: the weekly release is routinely
delayed by whichever team is mid-incident; tracking's load means the whole
application is provisioned for tracking; and a change to the tariff tables
broke invoicing twice last quarter.

There is no distributed tracing. Logs are per host. Deploys are a 40-minute
manual runbook.

Produce the plan you would actually run over the next two quarters. State your
assumptions and derive any number your argument depends on that the prompt does
not supply.

## Rubric

### 1. Assumptions and derived numbers

- **0** — No assumptions; no arithmetic.
- **1** — States assumptions but argues without figures.
- **2** — Uses the load figures to show which capability drives provisioning, and derives at least one number the plan turns on — the share of instances tracking accounts for, or the request-path cost of a split that was considered.
- **3** — Also quantifies what a split would add to a named request path, in latency or in availability, and uses that figure to decide the order of work.

### 2. Reading the three complaints separately

- **0** — Treats "split into microservices" as the answer to all three.
- **1** — Addresses the complaints but does not distinguish what each one requires.
- **2** — Maps each complaint to the mechanism that fixes it: release coupling needs independent deploy, provisioning needs independent scaling, and the tariff-to-invoicing breakage needs an enforced module boundary that a monolith can provide.
- **3** — Also states explicitly which complaints a modular monolith would resolve on its own, and therefore which parts of the system should not be split at all.

### 3. Choosing what to extract first

- **0** — Proposes extracting everything, or nothing, without a criterion.
- **1** — Picks a candidate with a weak justification.
- **2** — Extracts tracking first and justifies it on the data: its tables are nearly disjoint from the transactional core, it dominates load and growth, and its availability requirements differ from booking's.
- **3** — Also argues against extracting booking, on the grounds that its four-table transaction would become a saga, and names what that would cost.

### 4. The prerequisites

- **0** — Starts splitting immediately.
- **1** — Mentions tooling without sequencing it.
- **2** — Puts tracing, log correlation and automated deploys before the first extraction, and justifies this as a precondition rather than an improvement — the split removes the stack trace and multiplies the deploys.
- **3** — Also names what is needed to operate the first extracted service specifically: a contract between it and the monolith, a plan for the data it takes with it, and how the old code path is retired.

### 5. The end state, and what stays

- **0** — Proposes one service per team or one per entity.
- **1** — Gives an end state without justifying the boundaries.
- **2** — Argues the boundaries from data ownership and team ownership, explicitly rejects a split along entity lines, and leaves at least one capability inside the monolith with a reason.
- **3** — Also states how the plan would be judged at each checkpoint, and what result would stop it — for example tracking extracted and the remaining release still blocked, which would mean the diagnosis was wrong.

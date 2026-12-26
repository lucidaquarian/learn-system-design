## Prompt

You run the engineering organisation at a company selling clinical scheduling
software to hospitals. Single region. 340 hospital customers.

What exists today:

- A primary Postgres cluster with two read replicas, same region.
- Automated nightly `pg_dump` to object storage in the same cloud account,
  30-day retention, job success alerting via a dashboard nobody opens.
- An object store holding 40 TB of scanned documents, no cross-region copy.
- Infrastructure defined in Terraform, state in the same region.
- No DR plan document. One engineer has restored a backup, once, 14 months
  ago, into a laptop container, to debug a data question.

What matters:

- Scheduling is used from 05:00. A hospital that cannot see its schedule falls
  back to paper, and the recovery afterwards takes days.
- Three customers' contracts specify a 4-hour recovery and a 15-minute data
  loss limit. The other 337 have no stated terms.
- The scanned documents are legally required to be retained for 7 years and
  are read rarely — fewer than 200 requests a day across all customers.
- The budget conversation will happen, and "a second region" as a line item
  will be refused without numbers.

Produce the disaster-recovery design and the plan to get there. State your
assumptions, and derive any number your argument depends on.

## Rubric

### 1. The two numbers, per data set

- **0** — One RPO and one RTO for the whole system, or none at all.
- **1** — States RPO and RTO but applies them uniformly.
- **2** — Derives separate RPO and RTO per data set — the scheduling database, the document store, the infrastructure definition — and justifies each from the business facts rather than from what is currently achievable.
- **3** — Also reconciles the contractual 4 hours and 15 minutes with the 337 customers who have no terms, and makes an explicit argument for whether the strict numbers apply to everyone or only to some, naming what that choice costs either way.

### 2. The current state, assessed honestly

- **0** — Treats the existing backups as working.
- **1** — Notes that backups are untested.
- **2** — Identifies the specific gaps: the backup shares an account with production, nightly implies a 24-hour worst-case RPO, nobody has measured a restore, the documents have no second copy, and Terraform state is in the region being lost.
- **3** — Also computes the current real RPO and RTO as honestly as the evidence allows, says which of the two cannot be estimated at all without a drill, and puts the restore drill first in the plan because every later number depends on it.

### 3. Choosing the arrangement, and pricing it

- **0** — Picks cold, warm or active-active with no derivation.
- **1** — Picks one and describes it without costing it.
- **2** — Prices at least two points on the ladder against the derived RPO and RTO, notes that the database and the 40 TB document store do not need the same treatment, and reaches a defensible recommendation.
- **3** — Also builds the budget argument that will actually be had: the cost of the proposal against the cost of the outage it prevents, using the paper-fallback recovery time as the business impact, and offers a cheaper fallback position so the conversation does not end in a flat refusal.

### 4. What the diagram leaves out

- **0** — Does not address the mechanics of failing over.
- **1** — Mentions DNS or certificates without specifics.
- **2** — Works through the dependencies: DNS TTL lowered in advance, certificates valid and renewable from the standby, capacity available in the surviving region, Terraform state and CI reachable, and the secrets needed to bring the stack up.
- **3** — Also handles the direction of data after failover and the plan to fail back, and identifies the dependencies outside the region — identity, CI, the status page, the runbook's own hosting — with a concrete check for each.

### 5. The plan, and how it stays true

- **0** — Describes an end state with no sequence.
- **1** — A list of work items with no ordering rationale.
- **2** — Sequences the work so that risk falls early — separating the backup account and running a measured restore drill come before building anything — and specifies the drill: what is restored, where, what is verified, and what is recorded.
- **3** — Also specifies how the plan is kept honest over time: drills on a schedule and after storage changes, the measured restore time published as the real RTO, and a deliberate failover exercise, with a note on when the organisation will be ready to run one in production.

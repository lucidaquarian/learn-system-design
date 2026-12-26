## Prompt

A scheduling product has 3,400 business customers on one pooled deployment:
one application tier, one PostgreSQL primary with two replicas, and a
`tenant_id` column on every table. 11 million appointments, 940 GB.

The shape of the business has changed since that design was chosen.

- The largest customer is 31 percent of all write traffic. The next four are
  19 percent between them. The median customer is 0.004 percent.
- Twice this quarter, one customer's bulk import saturated the connection pool
  and the whole product was unavailable for 8 to 20 minutes.
- Three customers in regulated sectors are asking for contractual isolation
  guarantees, and two of them will not renew without one.
- A support engineer, debugging live, ran a query without a tenant predicate
  and saw another customer's appointment titles. Nothing was disclosed
  externally, and it was reported honestly.
- There are 61 places in the codebase that build SQL by hand.

Design the target state and the path to it. State your assumptions, and derive
any number your argument depends on that the prompt does not supply.

## Rubric

### 1. Reading the tenant distribution

- **0** — Picks one model for all 3,400 customers with no reference to the distribution.
- **1** — Notices the large customers but still proposes a single uniform model.
- **2** — Proposes a mixed estate: the long tail stays pooled, the handful of large or regulated customers move up, and the criteria for which rung a customer sits on are stated rather than assumed.
- **3** — Also derives the threshold from the numbers — the load or revenue at which a dedicated database pays for itself — and says what happens to a customer who crosses it in either direction.

### 2. Containing the noisy neighbour

- **0** — Proposes a global rate limit, or more connections.
- **1** — Proposes per-tenant limits without saying what is being counted.
- **2** — Accounts for work per tenant on the dimension that actually ran out — connections held and query time, not request count — and sheds or queues the tenant over its allowance rather than whoever arrives next.
- **3** — Also separates the bulk import path from the interactive one, and says what the largest customer sees when it hits its allowance and how that is communicated.

### 3. Closing the disclosure path

- **0** — Proposes a review checklist, or training.
- **1** — Proposes row-level security alone, with no account of the 61 hand-built queries.
- **2** — Sets the tenant at the edge from the authenticated principal, carries it in context the data layer reads, turns on row-level security underneath, and gives a plan for the 61 call sites that does not depend on finding them all by hand.
- **3** — Also addresses the human path that actually failed: what a support engineer debugging live is able to run, under what identity, and what makes a cross-tenant read visible afterwards.

### 4. Moving the first customer

- **0** — Describes a migration with no cutover plan or rollback.
- **1** — Describes a copy and a cutover, with downtime unquantified.
- **2** — Copies, catches up on changes, flips a routing lookup rather than deploying, keeps the old copy readable, and states the downtime and how it is bounded — plus how the schema and build stay identical across both homes.
- **3** — Also says how the move is verified before the flip and how it is reversed after it, and what the cross-tenant reporting path becomes once the data is in more than one place.

### 5. Sequencing and honesty about cost

- **0** — No ordering; treats all of this as one project.
- **1** — Orders the work but leaves the operational cost of the target state unstated.
- **2** — Does the cheap structural fixes first because they protect every customer immediately, then the isolation work for the few who need it — and states what the estate costs to operate afterwards, including migrations and restores against more than one home.
- **3** — Also names what is being given up: which guarantees the regulated customers get and which they do not, and what the team will say to the two who may not renew if the timeline does not meet them.

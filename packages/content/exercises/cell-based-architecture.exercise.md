## Prompt

You run a B2B expense-management product. One deployment, one database
cluster, 9,400 customers, three regions of customers all served from one.

The last four incidents:

1. A schema migration locked a table for 11 minutes. Every customer affected.
2. One customer's bulk import — 2.1 million receipts — saturated the write
   path for 40 minutes. Every customer affected.
3. A bad config push reached all instances in 90 seconds. Every customer
   affected, 26 minutes to roll back.
4. A regional network partition at the cloud provider. Every customer
   affected, because everything is in that region.

The commercial context: the three largest customers are 31% of revenue between
them and have contracts with availability terms. The smallest 8,000 customers
are self-serve and contribute 22%. A new regulated market requires that some
customers' data stay in their own jurisdiction.

Design a cell architecture. State your assumptions, and derive any number your
argument depends on.

## Rubric

### 1. Sizing from blast radius

- **0** — Picks a cell count with no justification.
- **1** — Argues for cells in general but derives no number.
- **2** — Starts from an acceptable affected share, derives a cell count from it, and shows what each of the four incidents would have cost at that count.
- **3** — Also handles that the four incidents have different shapes: one is a deploy, one is a noisy neighbour, one is a config push and one is a region, and says which of them cells actually fix and which need a different control.

### 2. Choosing the boundary

- **0** — Cells with no stated boundary.
- **1** — Picks tenant or region without engaging with the commercial facts.
- **2** — Chooses a boundary, justifies it against the tenant mix, and handles the size variance between the three largest customers and the self-serve long tail explicitly.
- **3** — Also composes the boundaries where they must compose — jurisdiction forces a regional split, and cells live inside that — and says what becomes impossible or expensive across cells, such as cross-customer reporting, naming what is given up.

### 3. The router and what else is shared

- **0** — Does not address routing.
- **1** — Names a router without specifying its data or failure behaviour.
- **2** — Specifies the mapping, where it is resolved, and how it behaves when unavailable — cacheable, stale-tolerant, or resolved in DNS — and justifies keeping it free of business logic.
- **3** — Also audits the other shared components on the request path, names at least three likely ones for this product, and says which must be cellularised, which may stay shared with a stated argument, and what the resulting true blast radius is.

### 4. Deployment and the control plane

- **0** — Does not change the deployment process.
- **1** — Deploys cell by cell without specifying waves or bake time.
- **2** — Defines waves, derives a bake time from the failure modes in the incident list rather than from convenience, and separates the control plane from the request path.
- **3** — Also addresses incident 3 specifically: a config push is not a deploy and usually bypasses the deployment pipeline entirely, so says how configuration is staged through the same waves, and defines the exception path for a change that genuinely must be fast.

### 5. Migration, and what it costs

- **0** — Presents the end state with no path to it.
- **1** — Proposes moving customers into cells without saying how.
- **2** — Sequences the migration so that value arrives before it is complete — the first cell is useful on its own — and specifies how a customer is moved between cells and what happens to their data and in-flight work during the move.
- **3** — Also quantifies the ongoing cost honestly: per-cell fixed overhead times the cell count, the operational surface of N copies, the capacity that cannot be pooled, and makes the case that the chosen cell count is where that cost meets the blast radius the business accepted.

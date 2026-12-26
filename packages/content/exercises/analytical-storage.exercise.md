## Prompt

A grocery delivery company runs everything from one Postgres cluster: a primary
and two replicas, 4 TB, 180 tables.

Current state:

- The data team queries replica 2 directly. Their dashboards run 40 queries that
  each scan `orders` (1.2 billion rows, 74 columns) and `order_items` (8 billion
  rows). Replica 2 is permanently at 95% disk I/O and is 40 minutes behind.
- Twice a week a dashboard refresh causes replica lag to exceed an hour, and the
  customer-facing "recent orders" page, which reads from replica 1, serves stale
  data during those windows.
- Finance exports CSVs monthly by hand and reconciles them in a spreadsheet.
- The data science team has a copy of 2023's orders in a bucket as 400,000
  Parquet files written by a one-off script, with no schema registered anywhere.
- A product team wants to add a "your spending this month" panel to the customer
  app, which needs a per-customer aggregate.
- There is a pending regulatory requirement to delete a customer's order history
  on request within 30 days.

Design the analytical platform. Say how data gets out of Postgres, what the
storage layout and table format are, what the catalog is, how each of the five
consumers is served, and how the deletion requirement is met.

State your assumptions before you design. If you need a number the prompt does
not give you, derive it and show the derivation.

## Rubric

### 1. Diagnosing the current failure

- **0** — Proposes a bigger replica or more replicas.
- **1** — Identifies the contention without explaining why the layout is the cause.
- **2** — Attributes the cost to the row-oriented layout: a 74-column table scanned for a handful of columns reads and discards most of every page, so no amount of replica capacity changes the work, and the replica lag is a symptom of that I/O.
- **3** — Also connects the two user-visible failures to one cause: replica 2's scans drive lag that reaches replica 1's consumers, so the stale "recent orders" page is caused by a dashboard, and says what the row-to-column change does to the bytes read, with an estimate.

### 2. Getting the data out

- **0** — Nightly `SELECT *` exports, or no mechanism.
- **1** — Proposes CDC or a batch export without addressing freshness or deletes.
- **2** — Uses log-based change data capture from Postgres into the lakehouse, justifies it over polling a timestamp (deletes, intermediate states, commit order), and plans the initial backfill of 1.2 billion rows with its handover to the log.
- **3** — Also states what the CDC path makes the tables into — a published interface — and what schema-change control that implies for a team of 180 tables, plus what the backfill does to the primary and whether it is taken from a replica.

### 3. Layout, table format and catalog

- **0** — Files in a bucket, or an unspecified "data lake".
- **1** — Chooses columnar files without a table format, or a table format without a catalog.
- **2** — Chooses columnar storage for the scan workload, an open table format for atomic commits, snapshot isolation and schema evolution, and a specific catalog, explaining what each layer contributes and why the 400,000 unregistered Parquet files are not already a table.
- **3** — Also addresses partitioning deliberately — by order date, with the pruning hidden from analysts — and notes the file-count problem the existing 400,000 files represent, with a compaction plan.

### 4. Serving the five consumers

- **0** — One mechanism for everything, or leaves consumers unaddressed.
- **1** — Serves the dashboards and ignores the rest.
- **2** — Routes each correctly: dashboards and data science to the lakehouse, finance to a scheduled job replacing the manual CSV, and the customer spending panel precomputed back into Postgres as rows rather than served from a scan.
- **3** — Also defends the boundary explicitly — an 800-millisecond scan does not belong behind a page load, and a replica is not an analytical store — and says what the per-customer aggregate's freshness and update path are.

### 5. Deletion within 30 days

- **0** — Not addressed, or assumes deleting from Postgres is sufficient.
- **1** — Notes that copies exist in the lakehouse without a mechanism to remove them.
- **2** — Uses the table format's row-level deletes so that removing one customer's history does not rewrite the table, and traces every copy — the lakehouse tables, the precomputed aggregates, and the unmanaged 2023 Parquet files.
- **3** — Also confronts the tension with snapshots and time travel: old snapshots still contain the deleted rows, so retention and snapshot expiry must be set to satisfy the 30 days, and says what that costs in lost time-travel range.

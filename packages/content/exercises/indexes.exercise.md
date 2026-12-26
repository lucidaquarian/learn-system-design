## Prompt

A multi-tenant support tool stores tickets in Postgres. The `tickets` table
holds 180 million rows across 4,000 tenants; the largest tenant has 9 million
rows and the median has 1,200. The row is about 600 bytes. Peak write rate is
900 inserts and 2,500 updates per second — most updates touch `status` and
`updated_at`.

Four queries matter.

1. The agent inbox: a tenant's open tickets, newest first, 50 at a time. 4,000
   requests per second, and the p99 target is 100 ms.
2. Ticket by id, 9,000 requests per second.
3. Search within one tenant by requester email, 200 requests per second.
4. A nightly export of every ticket closed in the last 24 hours, across all
   tenants.

Today the table has eight indexes, added one at a time over four years. Nobody
knows which are used. Write latency has doubled in a year and the indexes are
now larger than the table.

Propose the index set you would run, query by query, and the process you would
use to get there from here. State your assumptions before you design, and show
the arithmetic behind any number you rely on.

## Rubric

### 1. Assumptions and measurement before design

- **0** — Proposes indexes without stating assumptions or looking at anything.
- **1** — Mentions measuring index usage but does not say what would be measured or how the result would change the plan.
- **2** — States assumptions about selectivity and growth, and names the evidence needed first — index usage counts, query plans for the four queries, index sizes — before any index is dropped.
- **3** — Also derives a figure from the prompt, for example the share of the write cost attributable to indexes, or what 2,500 updates per second to `status` implies for an index on `status`.

### 2. Index design for each query

- **0** — One index per column, or a single index proposed for all four queries.
- **1** — Proposes composite indexes but does not justify column order.
- **2** — Gives each query an index whose column order follows from the query shape — equality columns first, then the range or sort column — and explicitly checks the leftmost-prefix rule against each query.
- **3** — Also identifies where one index serves two queries, where a covering index earns its extra width, and which query is best served by no index at all.

### 3. The write-side cost

- **0** — Treats indexes as read-only objects.
- **1** — Notes that indexes slow writes without connecting it to this workload.
- **2** — Connects the update pattern to the index set: an index on a frequently updated column is rewritten on every update, and says which proposed indexes are therefore expensive here.
- **3** — Also reasons about index bloat and maintenance from the update rate, and what that implies for operations over the following months.

### 4. The cross-tenant query

- **0** — Serves the nightly export with the same per-tenant index as everything else.
- **1** — Notes that the export does not fit the tenant-first index but proposes no alternative.
- **2** — Handles it separately — a replica, a partial index on recently closed tickets, partitioning by time, or accepting a scan on a replica — and says why that is better than adding an index that every write must maintain.
- **3** — Also quantifies the trade: what the dedicated index would cost on the write path against what the scan costs once a night, and decides on that basis.

### 5. Getting there safely

- **0** — Proposes dropping and creating indexes with no sequencing or rollback.
- **1** — Sequences the changes but gives no verification between steps.
- **2** — Builds new indexes concurrently before dropping any, verifies each query's plan against the new index, and drops the old ones one at a time with a way to measure the effect.
- **3** — Also states what would trigger a rollback, how quickly an index can be rebuilt if a drop was wrong, and why the drops happen last.

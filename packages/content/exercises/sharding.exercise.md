## Prompt

A B2B analytics product stores 14 billion `events` rows in a single
2-terabyte Postgres instance, growing 40 GB a day. There are 11,000 customer
accounts. The largest account produces 31% of all events; the top ten produce
68%. The median account produces about 4,000 events a day.

Four access patterns exist.

1. Ingest: 180,000 events per second at peak, each tagged with `account_id`,
   `user_id`, `event_name`, and `ts`.
2. The dashboard: counts and percentiles for one account over a chosen time
   range. 300 requests per second, p95 target 400 ms.
3. User-level drill-down: every event for one `user_id` within one account,
   newest first. 40 requests per second.
4. A platform-wide weekly report: event counts by `event_name` across all
   accounts.

The team proposes sharding on `hash(account_id)` across 32 shards.

Evaluate that proposal and give the design you would actually run. State your
assumptions before designing, and derive any number the prompt does not supply
that your argument depends on.

## Rubric

### 1. Assumptions and derived numbers

- **0** — No assumptions; no arithmetic.
- **1** — States assumptions but relies on unstated numbers.
- **2** — States assumptions about growth and request mix, and derives the figures the argument needs — for example per-shard write rate at 32 shards, or the storage each shard holds after a year.
- **3** — Also computes what the largest account alone implies for its shard, in both bytes and writes per second, and uses that figure as the decisive constraint.

### 2. Judging the proposed key

- **0** — Accepts or rejects `hash(account_id)` without analysis.
- **1** — Notes that it serves the dashboard query but does not examine the distribution.
- **2** — Confirms that it makes patterns 2 and 3 single-shard, and identifies the fatal problem: one account is 31% of the data and traffic, so at 32 shards one shard carries about ten times an even share — and at least 31% of all load at any shard count.
- **3** — Also shows that adding shards does not help this, because the skew is a property of a single key rather than of the boundaries.

### 3. Handling the skewed accounts

- **0** — Ignores the large accounts, or proposes a better hash function.
- **1** — Notes the skew and proposes rebalancing.
- **2** — Proposes a concrete mechanism that stops one key being one shard's problem — a composite key with a bucket component, dedicated shards for the largest accounts, or an explicit directory mapping account to shard — and says what it costs on the read path.
- **3** — Also says how an account is migrated when it grows into the skewed group, and what the application must do during that move.

### 4. The queries that do not fit

- **0** — Assumes all four patterns are served by the same shard layout.
- **1** — Notes that the weekly report fans out, with no plan.
- **2** — Routes the platform-wide report away from the serving path — pre-aggregation, an analytical copy, or a scheduled roll-up — and justifies it with the fan-out tail-latency argument rather than with effort.
- **3** — Also proposes how pattern 3 is kept single-shard — for example clustering by `user_id` and `ts` within the account's partition — and names what that costs on ingest.

### 5. Operating it

- **0** — Presents an end state with no path or no failure handling.
- **1** — Mentions migration but gives no sequence or signals.
- **2** — Gives an order of work with checkpoints, states what happens when one shard fails, and says which queries degrade rather than failing.
- **3** — Also names the metrics that would show the design failing — rows per shard against requests per shard, fan-out tail latency — and the thresholds at which the shard count or the key would be revisited.

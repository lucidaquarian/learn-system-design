## Prompt

A payments service stores every transaction in one MySQL table: 840 million
rows, 1.9 TB, 6,000 writes a second at peak, read by 14 services. The `amount`
column is a `DECIMAL(10,2)` holding a value in the account's currency, and there
is no currency column — the currency is implied by the account, which was fine
until the company launched in a second country.

The change: store minor units in a `BIGINT` and add an explicit `currency`
column, with both populated for every historical row. Two of the 14 reading
services are owned by teams who will not prioritise a change this quarter. The
application runs on 60 instances behind a rolling deploy that takes about 40
minutes end to end, and the team deploys several times a day.

Plan the migration. Cover the sequence of changes and their order against
deploys, how the historical rows are converted, what you do about the two teams
who will not move, and what rollback means at each point.

## Rubric

### 1. The shape of the change

- **0** — One migration that alters the column in place and backfills.
- **1** — Separates schema change from backfill without stating why the order matters.
- **2** — Expand, migrate, contract: add `amount_minor` and `currency` alongside the existing column, write both, backfill, move readers, and only then remove the old column — with each phase its own deploy.
- **3** — Also states the invariant that forces the shape — during each rolling deploy both builds are live against one schema, so every intermediate state must be correct on its own — and names a rename or an in-place type change as what this shape exists to avoid.

### 2. Deploy ordering

- **0** — Treats schema and code as one release.
- **1** — Notes that they are separate deploys without the rule.
- **2** — Gets both directions right: additive schema before the code that reads it, code before the drop, with the rollout completing fully between the steps.
- **3** — Also accounts for the 40-minute rollout and the several-deploys-a-day cadence — nothing may depend on a schema change landing seconds before a code change — and rejects migrations that run automatically at instance boot, where 60 instances race and a long migration blocks the rollout.

### 3. Converting 840 million rows

- **0** — A single `UPDATE` over the table.
- **1** — Batches, with no cursor or throttle.
- **2** — Key-range batches, each committed, with a stored cursor and a pause between them; the batch predicate excludes already-converted rows so a re-run is a no-op and a killed job resumes.
- **3** — Also drives the rate from a live signal — replica lag or p99, not a fixed sleep — reasons about whether the type change needs a copy-and-swap tool at all and prices it honestly if so (double the disk, amplified writes, hours during which deploys must not interfere, a brief lock at the swap), and accepts that the run takes days.

### 4. Locks, and what actually causes the outage

- **0** — No mention of locking.
- **1** — Notes that DDL on a large table takes a long lock.
- **2** — Identifies the queue: a pending exclusive lock blocks every query that arrives behind it, so even a fast DDL freezes the table when something is already holding a conflicting lock. Sets a short lock timeout and retries.
- **3** — Also checks for long-running transactions before each DDL step, chooses a window, and knows which of these changes are metadata-only on this engine and version and which rewrite the table — with the caveat that the answer differs by version, so it is verified rather than assumed.

### 5. Rollback, and the two teams who will not move

- **0** — Assumes the migration succeeds, or offers a symmetrical down migration for every step.
- **1** — Has a rollback plan for the schema but not for the backfill.
- **2** — Distinguishes the three cases: additive DDL reverses cheaply with the code rolled back first; the backfill is abandoned or resumed rather than reversed; dropping the old column is irreversible without a restore.
- **3** — Also keeps the contract step in its own release after a stated soak, prefers a reversible shape (rename out of the way, or keep the old column for a retention period) so that undo is a rename, and handles the two teams explicitly — the old column stays and keeps being written for a dated period, which is a deprecation with an owner and a date, not an indefinite hold.

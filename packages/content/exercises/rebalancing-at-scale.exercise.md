## Prompt

A messaging product stores 40 TB of messages across 12 shards, partitioned on
`hash(conversation_id) % 12`. Two shards are at 86% disk and the fleet needs
to grow to 24. Traffic is 90,000 writes and 400,000 reads per second, and the
service has a 99.9% availability objective with a p99 read target of 80 ms.

The team has three weeks before the fullest shard runs out of space.

Design the migration. Include the mechanism that keeps the new copy current,
the mechanism that moves the history, how fast the move runs, how the copy is
verified, and the sequence of cutover steps with the rollback cost at each.
Then say what you would change about the system so this is not necessary
again.

## Rubric

### 1. The seam between stream and copy

- **0** — Proposes a copy with no mechanism for concurrent writes, or does not address ordering.
- **1** — Mentions dual writes and a backfill without specifying which starts first.
- **2** — Starts the stream before the bulk copy and explains why: the seam is one fixed moment rather than a window as long as the backfill, and rows written behind the scanner would otherwise be lost.
- **3** — Also states the dual write's required properties — idempotent, and never failing the user's request — and compares an application-level dual write with driving the copy from the database's own replication log, naming what each inherits.

### 2. Rate and its effect on the objective

- **0** — No throttling, or a fixed rate with no justification.
- **1** — Says the copy should be throttled without a mechanism or a signal.
- **2** — Derives a copy rate from the latency objective and the available headroom, names the control (token bucket on rows or bytes, bounded copier concurrency) and the signal it backs off on, and computes roughly how long 40 TB takes at that rate.
- **3** — Also reconciles the resulting duration with the three-week deadline, and if it does not fit says explicitly what is traded — moving the fullest shards first, adding capacity another way to buy time, or accepting a specific latency impact during a named window.

### 3. Verification

- **0** — Asserts the copy is correct, or verifies only at the end.
- **1** — Proposes row counts alone.
- **2** — Uses counts per range, checksums per range and shadow reads, and says what each catches that the others do not.
- **3** — Also sets a mismatch threshold that accounts for rows written between the two reads, and describes classifying each mismatch as a dual-write defect, a backfill defect or a race before fixing it.

### 4. Cutover and rollback

- **0** — A single switch with no staging and no rollback path.
- **1** — Stages the cutover but does not state the rollback cost per step.
- **2** — Moves reads incrementally by key range or percentage, states that rollback is a configuration change while dual writes continue, and identifies retiring the old copy as the irreversible step.
- **3** — Also gives the retirement step an owner, a date and a retention period for the old copy, and names the specific hazard that it is usually removed as cleanup by someone who was not party to the decision.

### 5. Not doing this again

- **0** — No answer, or "add more shards sooner".
- **1** — Suggests monitoring disk usage more closely.
- **2** — Proposes over-provisioning the logical partition count so that future growth moves whole partitions rather than re-keying, and states the ongoing cost of that choice.
- **3** — Also names the signals that would trigger the next growth step early enough to be routine, and what the team would keep from this migration — the verification harness, the throttle, the runbook — rather than deleting it with the migration code.

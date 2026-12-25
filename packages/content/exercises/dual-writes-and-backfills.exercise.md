## Prompt

A ride-hailing company keeps trip records in a single PostgreSQL table: 1.2
billion rows, 3.1 TB, 9,000 inserts and 22,000 updates per minute at peak. Trips
are written by the dispatch service, updated by the driver app, the rider app
and a fares job, and corrected by an internal admin tool that writes SQL
directly.

The records are moving to a purpose-built trip store. Reads must cut over
service by service, the old table stays authoritative until each cut, and the
product has a 99.95% availability objective with a p99 read target of 120 ms.

Design the move. Cover the write path while both stores are live, the order and
rate of the backfill, what verification runs and what it reports, and how a
difference found three weeks in is turned into a fix.

## Rubric

### 1. The dual write itself

- **0** — Writes to both stores inline and treats the pair as atomic.
- **1** — Notes that the two writes are not atomic without saying what the request path does when the second fails.
- **2** — Keeps the second write off the user's critical path so the new store cannot fail live requests, makes it idempotent and conditional on a version or updated-at, and records every failure as a queued repair rather than a log line.
- **3** — Also enumerates the ways the copies diverge beyond a failed write — a timeout being an unknown rather than a failure, a process death between the two, and two writers interleaving in opposite orders on the two stores — and names the admin tool writing SQL directly as a write path that bypasses the dual write entirely.

### 2. Sequencing

- **0** — Backfills first, or does not state an order.
- **1** — Names both mechanisms but leaves the order implicit.
- **2** — Switches the dual write on at a stated moment T and backfills everything older than T, and explains that the alternative leaves a gap as long as the backfill containing every change made behind the scanner.
- **3** — Also states what makes the two mechanisms safe to overlap: the backfill will collide with rows the dual write has already updated, so the copy must lose that collision, which is what the conditional write buys.

### 3. Rate, and its effect on the objective

- **0** — No throttle, or a fixed rate with no justification.
- **1** — Says the backfill should be throttled without a mechanism or a signal.
- **2** — Walks the table in key ranges with a resumable cursor, bounds copier concurrency, rate-limits rows or bytes, backs off on a named signal (live p99 or replica lag), and computes roughly how long 1.2 billion rows take at that rate.
- **3** — Also treats the resulting duration as a planning input rather than a problem — naming what spans it (deploys that must not reset the cursor, an on-call rotation, a verification job running throughout) — and says what would be traded if the duration were unacceptable.

### 4. Verification

- **0** — Verifies once, or asserts the copy is correct.
- **1** — Proposes row counts, or a single end-of-backfill comparison.
- **2** — Runs counts per range, checksums per range and shadow reads continuously, says what each catches that the others cannot, and reports a rate rather than a verdict.
- **3** — Also sets a mismatch budget that accounts for rows changing between the two reads of a comparison, states that the signal is the rate rising or clustering in one key range or code path, and identifies shadow reads as the only check that exercises the new read path rather than the stored bytes.

### 5. From a difference to a fix

- **0** — Repairs every mismatch with one script.
- **1** — Investigates mismatches case by case with no classification.
- **2** — Classifies each mismatch as a write-path defect, a copy defect or a race, and applies the matching fix — fix the path, re-run the range, or do nothing.
- **3** — Also handles authority changing at cutover (a repair that copies old over new after the cut resurrects stale data), keeps the dual write running past the cutover because it is what makes rollback a configuration change, and names who ends it and when, tying the end of the dual write to the old table being dropped rather than to reads having moved.

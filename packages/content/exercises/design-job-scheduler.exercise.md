## Prompt

A payroll platform serves 22,000 employer accounts. It currently runs
scheduled work from a single machine's `cron`, calling into the monolith.

The work it has to schedule:

1. **Pay runs.** Each employer has a pay calendar; 61% land on the last
   working day of the month. A pay run for a large employer takes 25 minutes
   and writes to a bank payment file. Running one twice would submit a
   duplicate payment batch.
2. **Statutory filings.** Due at a fixed local time in the employer's
   jurisdiction. 14 jurisdictions, 9 time zones, and two of them observe
   daylight saving on different dates from the platform's own region.
3. **Reminders.** "Your pay run is in 3 days" — roughly 400,000 delayed jobs
   outstanding at any time, each scheduled days to months ahead.
4. **Retries.** A failed bank submission is retried with exponential backoff
   out to 6 hours.

Constraints:

- A pay run that is late by more than 90 minutes is a regulatory issue in
  four of the jurisdictions.
- The three largest employers are 19% of all payroll volume between them.
- The team has 12 worker machines and cannot get more this year.

Design the scheduler. State your assumptions before designing, and derive any
number your argument depends on that the prompt does not supply.

## Rubric

### 1. Assumptions and derived numbers

- **0** — No assumptions; no arithmetic.
- **1** — States assumptions but never quantifies the month-end peak or the pool's capacity.
- **2** — Derives the month-end concurrency implied by 61% of 22,000 pay runs on one day, the worker-hours those runs need, and whether 12 machines can absorb them inside the 90-minute regulatory window.
- **3** — Also shows the arithmetic for the delayed-reminder store — outstanding rows, write rate, and the read pattern of the due-time index — and uses it to justify the structure chosen for it rather than asserting one.

### 2. The due-time index and the firing path

- **0** — Keeps a polled table with every instance polling it.
- **1** — Proposes partitioning without saying what owns a partition or what happens when an owner dies.
- **2** — Partitions the index, assigns ownership per shard with a renewable lease, and keeps only the near future in memory; explains how firing accuracy is achieved and what the accuracy budget is.
- **3** — Also handles the time-zone requirement explicitly: stores the schedule in local time with the zone rather than as a UTC instant, and says what happens to a 02:30 filing on a day when 02:30 does not exist or occurs twice.

### 3. Duplicate execution, given what a duplicate costs here

- **0** — Claims exactly-once, or ignores the duplicate-payment risk.
- **1** — Mentions idempotency without naming a key or a mechanism.
- **2** — States that execution is at-least-once, chooses an occurrence key, and gives the mechanism that makes a second pay run a no-op — a uniqueness constraint on the key recorded before the bank file is produced, not after.
- **3** — Also addresses the worker that is presumed dead but is not: lease extension from the worker, a fencing token or equivalent on the write that produces the payment file, and what the operator sees when both happen.

### 4. Month-end, and who waits

- **0** — Assumes the pool absorbs the peak.
- **1** — Notes the peak without a mechanism for sharing the pool.
- **2** — Gives a concrete fairness mechanism — per-employer queues, a concurrency cap, or separate pools by job class — and shows that reminders and retries cannot starve pay runs at month end, or that pay runs cannot starve filings.
- **3** — Also makes the regulatory window a first-class constraint: an admission or priority rule derived from each job's deadline rather than from its arrival time, and a statement of what the system sheds first when it cannot meet everything.

### 5. Failover, and what you would watch

- **0** — No account of the scheduler failing.
- **1** — Mentions leader election without saying what happens to work due during the gap.
- **2** — Covers both directions of a failover — duplicate fires, which the occurrence key absorbs, and missed fires, which need a per-job catch-up policy — and names the policy each of the four job types gets.
- **3** — Also names the signals that would reveal the design failing before a customer does: scheduling delay per employer and per class, lease extensions running long, dead-letter arrivals, and the month-end projection that says the window will be missed while there is still time to act.

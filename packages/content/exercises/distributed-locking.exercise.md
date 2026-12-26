## Prompt

A logistics platform runs a job that, for each warehouse, selects the orders
due for dispatch, books a carrier collection slot through a third-party API,
writes the booking reference to Postgres, and emails the warehouse manager a
manifest.

The job runs every 10 minutes per warehouse across 70 warehouses, on a pool of
pre-emptible workers. It takes between 20 seconds and 9 minutes. Today a worker
takes a 5-minute Redis lock keyed on the warehouse id before starting.

Over six months the team has seen:

- Two carrier collections booked for one warehouse on the same slot, billed
  twice, three times.
- Duplicate manifest emails, roughly weekly.
- One incident where a Redis failover left two workers holding the lock for the
  same warehouse simultaneously.

Rework the design. The carrier API supports an idempotency key on booking
creation; Postgres is available; the email gateway offers nothing.

## Rubric

### 1. Classifying each effect

- **0** — Treats the job as one unit needing one lock.
- **1** — Notes that some duplicates matter more than others.
- **2** — Classifies each of the three side effects separately: the carrier booking is a correctness concern with a monetary cost, the Postgres write is correctness but locally fixable, and the duplicate email is an efficiency and annoyance concern.
- **3** — Also observes that the lock's 5-minute TTL is shorter than the job's 9-minute tail, so the lock expires mid-run as a matter of routine rather than only under failure, and that this alone explains the recurring duplicates without any Redis fault.

### 2. The failover incident

- **0** — Attributes it to a Redis bug or misconfiguration.
- **1** — Notes that the lock was lost during failover.
- **2** — Explains that Redis replication is asynchronous, so a replica promoted without the grant will issue it again, and that this makes a single-node Redis lock unsound for correctness independently of the TTL problem.
- **3** — Also says why moving to Redlock would not resolve the carrier double-booking, since the decisive gap is the absence of a fencing token rather than the single point of failure.

### 3. Making the carrier booking safe

- **0** — Relies on a better lock.
- **1** — Proposes a stronger lock service without a resource-side check.
- **2** — Uses the carrier's idempotency key, derived deterministically from warehouse and slot rather than generated per attempt, so a second worker's booking collapses onto the first — and notes that this makes the booking safe without any lock at all.
- **3** — Also specifies what the key is derived from and why that derivation is stable across workers and retries, and what happens if the carrier's idempotency window is shorter than the job's retry horizon.

### 4. The parts the API cannot fix

- **0** — No treatment of the email or the Postgres write.
- **1** — Mentions them without a mechanism.
- **2** — Guards the Postgres write with a conditional update on a version or a unique constraint on the booking, and handles the email by recording the send in the same transaction so a second worker sees it has happened — accepting that the gateway itself offers no protection.
- **3** — Also acknowledges the residual window on the email, where a worker dies after sending and before recording, and chooses explicitly between a duplicate email and a missing one, with a reason.

### 5. The design that removes the question

- **0** — Keeps a lock-based design.
- **1** — Suggests partitioning without detail.
- **2** — Proposes routing each warehouse's job to a single consumer by partitioning on the warehouse id, so exclusion is structural, and explains what this does to the lock: it becomes an efficiency measure or disappears.
- **3** — Also states honestly what partitioning does not solve — a partition reassignment during a rebalance can still overlap two consumers briefly — and keeps the resource-side checks for exactly that reason rather than treating partitioning as sufficient on its own.

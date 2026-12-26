## Prompt

A payroll platform was unable to submit payments for three hours and ten
minutes on the last working day of the month — the single worst window in its
calendar. The postmortem is complete and uncontested. Its eleven findings:

1. A schema migration added a column with a default, locking a table for nine minutes.
2. The submission worker retried the locked write every 200 ms with no backoff.
3. Retries filled the worker's queue, which is shared with the (unrelated) reporting job.
4. The queue has no per-producer limit.
5. The alert fired on submission failures, forty minutes after the lock began.
6. There is no dashboard showing queue depth by producer.
7. The migration ran during business hours because the change calendar is advisory.
8. The on-call engineer had never seen this subsystem.
9. The escalation path in the runbook named someone who left in January.
10. Customers were told "a delay" without an estimate, three times.
11. A manual replay of submissions created 44 duplicate payments, later reversed.

Sort the eleven, choose what to build, sequence it, and plan the conversation
with a product organisation that has a committed quarter. Say who owns what
afterwards.

## Rubric

### 1. Sorting the findings

- **0** — Treats all eleven as a to-do list, or ranks them by how easy they are.
- **1** — Separates urgent from non-urgent without a stated test.
- **2** — Sorts into structural, operational and incidental with a test stated and applied consistently, and places at least the queue sharing, the missing per-producer limit and the unbounded retry in the structural bin.
- **3** — Also defends at least one contested placement explicitly — the advisory change calendar, or the duplicate-creating replay — and acknowledges that the duplicates are a second, separate defect that the incident exposed rather than caused.

### 2. Reading the mechanism rather than the trigger

- **0** — Concludes that migrations should not add columns with defaults.
- **1** — Identifies the lock as the cause and stops there.
- **2** — Describes the amplification chain: a brief lock becomes a three-hour outage because retries are unbounded and the queue is shared, and notes that either break alone would have contained it.
- **3** — Also states what the next incident looks like with the trigger removed — any slow write, from any cause, produces the same outage — and uses that to argue the structural bin without reference to migrations at all.

### 3. Sequencing and honesty about clocks

- **0** — Proposes one list of fixes with no ordering or cost.
- **1** — Orders the work by intuition about importance.
- **2** — Ranks by recurrence risk with likelihood, cost of occurrence and cost of fix each stated, and produces at least two candidates on different clocks with their durations.
- **3** — Also separates containment from the real design, says in writing that the quick fix is not the answer, and explicitly declines at least one plausible item as not justified by this incident — including the idempotency work for the replay, which is justified on its own terms rather than by this outage.

### 4. Making the case

- **0** — Argues reliability against features, or escalates.
- **1** — Quantifies the outage but does not price the fix.
- **2** — Converts to the organisation's units — money, frequency of the class, engineer-days — and names the class rather than the incident.
- **3** — Also attaches the work to planned features that would worsen it, states the condition under which the team would drop the request, and notes the specific leverage and specific risk of this being the last working day of the month, without relying on fear.

### 5. Ownership of what the redesign creates

- **0** — Does not mention ownership, or assigns the action items to teams.
- **1** — Names owners for the fixes but not for the new controls.
- **2** — Gives every new tuning surface — per-producer limits, backoff parameters, queue-depth alerting — a named person and a review cadence, and gives every action item a person and a date.
- **3** — Also addresses the on-call gap directly rather than as training, notes that the runbook's dead escalation path was itself an unowned action item from an earlier incident, and says who owns the change calendar question, since making it binding is an organisational change rather than an engineering one.

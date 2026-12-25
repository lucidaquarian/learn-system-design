## Prompt

A media company runs four workloads. They are on rented instances today, and a
new platform lead has asked which, if any, should move to functions.

- **Thumbnailer** — triggered when a file lands in object storage. 90,000
  events on a normal day, 400,000 on the day after a large upload batch. Each
  takes 300 ms to 9 s depending on the source file. Currently 6 instances,
  provisioned for the batch day, at about 11% average utilisation.
- **Public API** — 2,800 requests per second, flat across the day, p99 budget
  120 ms. 14 instances at about 60% utilisation.
- **Nightly rights reconciliation** — runs at 01:00, takes 50 minutes, reads
  about 40 GB from Postgres, holds a large in-memory index while it runs.
- **Webhook receiver** — accepts callbacks from three partners. 300 to 4,000
  requests per hour, unpredictable, must respond within 5 s or the partner
  retries. 2 instances at about 3% utilisation.

Postgres accepts 400 connections and is at about 240 in use at peak. There is
no connection proxy. The team has metrics and logs, but no distributed tracing.

For each workload, recommend instances or functions, and say what would have to
be built or changed for the recommendation to be safe. State the assumptions
and derive any number the argument depends on that the prompt does not give.

## Rubric

### 1. Utilisation arithmetic

- **0** — Recommends by preference, with no reference to the figures.
- **1** — Cites utilisation without using it.
- **2** — Uses the utilisation figures to place each workload on the cost curve, and shows the reasoning for at least two — including that 11% and 3% are the strong cases and 60% flat is not.
- **3** — Also estimates the function bill for at least one workload from invocation count and duration, states the price assumption used, and says what measurement would replace it.

### 2. Cold starts against each latency budget

- **0** — Does not mention cold starts, or mentions them without reference to the budgets.
- **1** — Notes that cold starts exist.
- **2** — Relates them to each workload's actual tolerance: irrelevant to the thumbnailer, fatal to a 120 ms p99 budget, and acceptable inside a 5 s partner timeout — and notes that the quiet webhook receiver will be cold often.
- **3** — Also considers provisioned concurrency for a specific workload and says what it reintroduces, concluding whether it is worth it there.

### 3. The hard constraints

- **0** — Misses that one workload cannot run as a function.
- **1** — Notes the time limit without consequence.
- **2** — Rules the 50-minute reconciliation out on the execution time limit and the in-memory index, and says what the alternative would be — chunking with durable state — and that it is real work rather than a configuration change.
- **3** — Also identifies the resulting trade honestly: either keep it on an instance, or pay for a redesign, and names a condition under which the redesign would be worth doing anyway.

### 4. The connection ceiling

- **0** — Does not consider the database.
- **1** — Mentions connections in passing.
- **2** — Shows that the thumbnailer's batch-day concurrency, running as functions, would demand far more connections than the 160 of headroom left, and requires a connection proxy before the move rather than after.
- **3** — Also derives an approximate peak concurrency from the event rate and duration, states the arithmetic, and says what to measure to confirm it.

### 5. Observability and coupling, priced honestly

- **0** — Treats the move as having no operational cost.
- **1** — Mentions tooling or lock-in generically.
- **2** — States that no host to log into makes tracing a prerequisite rather than an improvement for the workloads being moved, and treats vendor coupling as a bounded cost with a rough size rather than a veto.
- **3** — Also sequences the whole recommendation: which workload moves first, why that one, and what result would stop the next move.

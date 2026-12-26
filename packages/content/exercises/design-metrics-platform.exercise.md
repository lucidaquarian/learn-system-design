## Prompt

A payments company runs its own observability stack for 1,100 services
across four regions. It is being replaced because the current one falls over
roughly monthly and costs more than the fraud-detection platform it monitors.

What they have:

- 1,100 services, about 30,000 containers, each exposing 250 to 2,000 metrics,
  scraped every 15 seconds. Container lifetimes average 4 hours.
- A regulatory obligation to answer "what was the error rate for this merchant
  on this date" for 7 years.
- 14,000 alert rules, evaluated every 30 seconds, owned by 60 teams.
- The three most recent outages were all caused by one team shipping a new
  label, twice `merchant_id` and once a URL containing an order reference.
- Engineers complain that dashboards covering more than a week are unusable,
  and that nobody can tell whether a chart's change is real.

Design the platform. State your assumptions, and derive any number your
argument depends on that the prompt does not give you.

## Rubric

### 1. Assumptions and derived numbers

- **0** — No assumptions; no arithmetic.
- **1** — Repeats the given figures without deriving an ingest rate or a storage cost.
- **2** — Derives points per second from containers, metrics and scrape interval, converts to bytes per day under a stated compression assumption, and projects annual cost for the retention policy proposed.
- **3** — Also derives active series count — including the churn from four-hour container lifetimes, which creates new series continuously — and uses that rather than point volume to size the index.

### 2. Retention and resolution

- **0** — Proposes keeping everything, or deleting on a single global rule.
- **1** — Mentions downsampling without a ladder or a justification.
- **2** — Defines tiers with explicit resolutions and lifetimes, shows the storage each costs, and says which aggregates each rollup bucket carries and why an average alone is insufficient.
- **3** — Also separates the seven-year regulatory obligation from the operational metrics rather than applying one policy to both — recognising that a per-merchant error rate for seven years is a different product, with different storage, than a dashboard metric.

### 3. Cardinality control

- **0** — No limits; relies on teams being careful.
- **1** — Proposes a review process or documentation.
- **2** — Enforces limits at ingest: a per-metric and per-tenant series ceiling, rejection with a visible counter rather than silent failure, label allowlists on high-volume metrics, and normalisation of path-like labels in the client library.
- **3** — Also addresses the three named outages specifically, and the blast radius question: one team's bad label must not degrade the other fifty-nine, which requires per-tenant isolation of ingest resources rather than only a global limit.

### 4. Query and alerting paths

- **0** — One query path serves everything.
- **1** — Notes that alerting is high volume without separating it.
- **2** — Gives alert evaluation its own capacity, explains how a multi-week dashboard is served from the coarsest adequate tier, and states how the resolution served is reported back to the user.
- **3** — Also reasons about the 14,000 rules as a workload in its own right: how they are scheduled so that 60 teams' rules do not all fire on the same second, and what happens to evaluation when the storage layer is degraded — which is exactly when alerting matters most.

### 5. Failure, and what you would watch

- **0** — No account of the platform failing.
- **1** — Mentions replication without saying what is lost.
- **2** — States the durability requirement honestly for operational metrics, says what is lost on a node failure and how the most recent window is recovered, and notes which failures are acceptable.
- **3** — Also names the signals that reveal the platform failing before engineers do: rollup lag, series-limit rejections per tenant, the age of the most recent sample a query returned, and the ratio of index memory to configured limit — and says which of those pages somebody.

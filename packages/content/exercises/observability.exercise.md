## Prompt

You have joined a company with 40 services, no tracing, and a metrics bill of
$390,000 a year that grew 60% in the last twelve months. Logs are unstructured
text in a per-service stream with 7-day retention.

The incident that got you hired: a checkout slowdown took 4 hours to diagnose.
The cause was a single downstream call that stopped being served from cache.
Every signal needed to find it in minutes was technically already present.

Constraints you have been given:

- The observability budget is capped at its current level. Anything you add has
  to be paid for by something you remove.
- 40 services across 6 teams. You cannot require all 40 to change at once.
- Peak traffic is 18,000 requests a second; the checkout path is 4 of the 40
  services and accounts for most of the revenue.

Design the observability for this system, and the order you would build it in.
State your assumptions, and derive any number your argument depends on.

## Rubric

### 1. Matching signals to questions

- **0** — Proposes collecting more of everything.
- **1** — Names metrics, logs and traces without tying each to a question it alone can answer.
- **2** — States what each signal is for in this system, with the 4-hour incident as the worked example: which signal would have answered which step, and where the 4 hours actually went.
- **3** — Also identifies which question is currently unanswerable at any price with the signals they have, and shows that adding a trace on one path closes it, rather than arguing for coverage in general.

### 2. Controlling the metrics bill

- **0** — Does not engage with the budget, or proposes a cheaper vendor.
- **1** — Suggests reducing retention or resolution without naming what drives the cost.
- **2** — Identifies cardinality as the growth driver, proposes an audit that finds unbounded labels, and quantifies the saving in series rather than in vague percentages.
- **3** — Also proposes a standing control, not just a clean-up: a cardinality limit per metric enforced at ingest or in review, a named owner for new labels, and a check for labels that are bounded today and will not be in a year.

### 3. Tracing, propagation and sampling

- **0** — "Add distributed tracing" with no plan.
- **1** — Chooses a tracing stack but does not address the 40 services or the sampling cost.
- **2** — Starts with the checkout path, specifies context propagation and what breaks if one service in the path does not forward the header, and chooses a sampling strategy with an argument about which requests are worth keeping.
- **3** — Also derives the cost: span volume at 18,000 requests a second at the chosen sampling rate, what tail-based sampling costs at the collector, and how that is paid for out of the metrics saving.

### 4. Logs, and making them joinable

- **0** — Leaves logs as they are.
- **1** — Proposes structured logging without addressing correlation.
- **2** — Specifies a correlation id generated at the edge and propagated, structured events with a small agreed field set, and a retention or sampling change that pays for the structure.
- **3** — Also handles the migration across 6 teams: what the first service must do for the second to benefit, which part gets a shared library rather than a convention, and what is enforced in review versus left to each team.

### 5. Sequencing and what it is worth

- **0** — No order; everything is proposed at once.
- **1** — An order, with no argument for why it is that order.
- **2** — Sequences the work so each step is useful before the next one lands — correlation id first, then the critical-path trace, then the cardinality clean-up that funds it — with a reason for each position.
- **3** — Also states what success looks like in the same terms as the incident that prompted it: the time to answer "is it broken", "which part" and "what exactly" for the next checkout slowdown, and which of those the plan does not improve.

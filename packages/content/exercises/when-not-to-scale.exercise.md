## Prompt

You joined six weeks ago as the first staff engineer at a company selling
compliance software to mid-sized banks. 14 engineers, one Rails monolith, one
PostgreSQL instance, one Redis, deployed to two application servers behind a
load balancer.

Measured facts:

- 90 requests a second at the weekday peak, growing roughly 70 percent a year.
- The database runs at 18 percent CPU at peak on an instance with 16 vCPU and
  64 GB of memory. The working set is about 40 GB.
- p50 request latency is 210 ms. p99 is 2.8 seconds.
- A trace of the slowest endpoint — the compliance report page — shows 2.4
  seconds of its 2.9 in a single query that scans an audit table, and the rest
  spread thin.
- Deploys take 40 minutes and fail about one time in five, usually in a flaky
  test. The team ships twice a week and wants to ship daily.
- Two engineers are on call for everything.

A respected senior engineer has written a proposal to break the monolith into
seven services, arguing that at 70 percent growth the company will hit a wall
within eighteen months and that splitting now is cheaper than splitting under
pressure. Several engineers are enthusiastic. The CTO has asked you for a
recommendation by Friday.

Give it. Derive the numbers your argument needs. Assume you will have to
deliver this to the room, including the author of the proposal.

## Rubric

### 1. Reading the measurements that are already there

- **0** — Argues from preference without using the supplied figures.
- **1** — Notes that load is low without connecting it to a ceiling.
- **2** — Derives a scale ceiling from the given numbers — 18 percent CPU at 90 requests a second implies several hundred before the database is the limit — applies the 70 percent growth to it, and states the resulting runway in months, flagging the assumption that load scales roughly linearly with CPU.
- **3** — Also observes that the 40 GB working set fits in 64 GB of memory, so the database is serving from memory and the headroom estimate is not limited by disk, and says which measurement would falsify the conclusion.

### 2. Naming the real constraint

- **0** — Accepts the framing that the system has outgrown its architecture.
- **1** — Notices the slow query but still treats scale as the main issue.
- **2** — Identifies that the p99 is one unindexed audit-table scan rather than a throughput problem, that splitting into services would relocate that query without improving it, and that the 40-minute 20-percent-failure deploy pipeline is a larger brake on delivery than anything in the architecture.
- **3** — Also names the constraint nobody put in the proposal: fourteen engineers and two on-call people cannot operate seven services, so the proposal adds load to the most exhausted resource the company has.

### 3. Pricing the split honestly

- **0** — Rejects the proposal as premature with no costing.
- **1** — Lists the costs of distribution generically.
- **2** — Prices this split concretely — what the known cross-service calls become, which transactions stop being atomic, seven pipelines and seven sets of alerts against two on-call engineers — and converts it into the delivery slowdown the team would feel while the work is in flight and afterwards.
- **3** — Also engages the proposal's strongest argument on its own terms rather than a weakened version: that splitting under pressure is worse. Concedes where it is right and says what makes it not apply here.

### 4. What you would do instead, and in what order

- **0** — Recommends only that the split be deferred.
- **1** — Suggests fixing the slow query.
- **2** — Proposes an ordered plan — index or restructure the audit query, then the deploy pipeline and the flaky tests, then the specific extractions that are genuinely worth it on their own merits — with an estimate for each and a statement of what each buys.
- **3** — Also says which single extraction, if any, is justified now and why it is different from the other six, and what work to do today that makes a later split cheaper without paying for it yet.

### 5. Delivering the no

- **0** — Says the proposal is premature.
- **1** — Declines with reasoning but nothing the room can check later.
- **2** — Gives the four-part answer: the measured number, a tripwire that is specific and observable and attached to something already running, the first two moves when it fires, and the visible work the capacity goes to instead — in language that credits the proposal's author rather than overruling them.
- **3** — Also records the decision where it will be reopened, including what would change the recommendation, and names what the author of the proposal should own so the disagreement produces a collaborator rather than a loss.

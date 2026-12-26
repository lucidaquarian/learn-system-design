## Prompt

You have joined as the first staff engineer at a payments company. Nothing has
ever been deliberately broken.

The system: 60 services, 3 regions, cells by tenant within each region (12
cells per region). Circuit breakers on every dependency, bulkheads on thread
pools, retries with jitter, a documented set of fallbacks. An SLO of 99.95% on
the payment-authorisation path, with an error budget currently 70% unspent.

What makes this hard:

- It is a payments company. A failed authorisation is money, and a duplicated
  one is worse.
- The last three incidents were all cascades that the controls above were
  supposed to prevent, and each time a post-incident review concluded the
  control "wasn't configured correctly".
- The VP of engineering is supportive in principle and has said "not in
  production".
- Four of the sixty services were acquired and are operated by a team that
  joined six months ago.

Design the chaos engineering programme: the first six months, with the first
three experiments specified in full. State your assumptions, and derive any
number your argument depends on.

## Rubric

### 1. The first experiment

- **0** — Starts with something ambitious: a region evacuation, a dependency removal.
- **1** — Starts small but specifies no hypothesis or abort condition.
- **2** — Specifies the first experiment completely: the steady-state hypothesis in user-facing terms, a concrete prediction, the blast radius, and an automated abort condition with its threshold — and the experiment is small enough that its real purpose is to find out whether an experiment can be run.
- **3** — Also predicts what the first experiment will actually find — alerting gaps, missing dashboards, access problems — and says how those findings will be handled, since they arrive before any software finding does.

### 2. Handling "not in production"

- **0** — Ignores the constraint, or accepts it and runs only in staging indefinitely.
- **1** — Argues production is necessary without a path to getting there.
- **2** — Makes the argument concretely — staging has different data volumes, cache hit rates and pool sizes, and the alerting, runbooks and people exist only in production — and proposes a path that earns the permission rather than demanding it.
- **3** — Also uses the cells: a blast radius already agreed as acceptable turns the question from "production or not" into "which cell, and what share of customers is that", and says what evidence would be needed to move from one cell to several.

### 3. Experiments two and three, and the progression

- **0** — No progression, or each experiment changes several variables at once.
- **1** — A plausible sequence with no rationale for the order.
- **2** — Specifies two more experiments in the same detail, each adding exactly one unfamiliar thing, and justifies the order against the three cascading incidents that prompted the work.
- **3** — Also targets the specific failure mode those incidents shared: a control that was believed to work and did not, which argues for latency injection against a dependency with an error-rate breaker, and says what the prediction is and what each possible outcome would mean.

### 4. The payments constraint

- **0** — Treats payments like any other workload.
- **1** — Notes the risk and proposes being careful.
- **2** — Distinguishes what can be injected on the authorisation path from what cannot, addresses duplicate authorisation explicitly, and says which experiments must use a non-money-moving path or a test tenant and why that limits what they prove.
- **3** — Also handles idempotency as a thing to test rather than assume — a timeout-and-retry experiment against the authorisation path is exactly the experiment the business is most afraid of and most needs — and specifies the controls that make it safe to run.

### 5. The programme, and the acquired services

- **0** — A list of experiments, with no programme around them.
- **1** — A schedule, with no mention of findings, ownership or decay.
- **2** — Defines how findings are recorded and acted on, that a passing experiment is re-run because it decays, that a fixed failure is re-run identically, and includes game days with a reason for what they add.
- **3** — Also addresses the acquired services as the highest-value and highest-risk target — the least-understood part of the system, operated by the team with the least context — and proposes a sequence that builds their confidence rather than starting by breaking their services in front of everyone.

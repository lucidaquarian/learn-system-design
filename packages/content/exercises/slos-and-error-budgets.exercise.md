## Prompt

You run the platform group at a company with a B2B scheduling product. There
are four user-facing services and no SLOs anywhere.

What you know:

- The booking API handles 2,400 requests a second at peak. Its p50 is 90 ms,
  p99 is 1.4 s. About 0.4% of requests return a 5xx; another 1.1% return a 200
  with an empty results array because a downstream search call timed out.
- The notification service sends booking confirmations. Delivery is usually
  under 10 seconds and occasionally takes 20 minutes. Nobody is measuring it.
- Enterprise contracts promise "99.9% uptime", undefined, with a 10% service
  credit. Last quarter one customer claimed a credit for an incident during
  which every health check was green.
- The infrastructure team spent 60% of the last quarter on unplanned work.
  Two engineers have said in reviews that they are considering leaving.
- A product deadline in six weeks requires a database migration that the
  infrastructure team believes carries real risk.

Design the SLIs, SLOs and error budget policy. State your assumptions, and
derive any number your argument depends on.

## Rubric

### 1. Choosing indicators

- **0** — Proposes uptime or health-check-based indicators.
- **1** — Proposes request-success indicators without addressing where they are measured or what counts as success.
- **2** — Defines an indicator per user journey as a proportion of events a user cared about, with an explicit threshold rather than an average, and says where each is measured and why that point rather than inside the service.
- **3** — Also handles the 1.1% of empty 200s: states whether they count as failures, justifies it from the user's point of view, and names the instrumentation change needed to tell them apart from genuine empty results.

### 2. Setting the objectives

- **0** — Picks 99.9% for everything, or "as high as possible".
- **1** — Different targets per service, without deriving them from current performance or user need.
- **2** — Derives targets from the measured baseline and from what the journey needs, shows the minutes a month each allows, and explains why the notification service's target is expressed differently from the booking API's.
- **3** — Also argues the cost of the next nine for at least one service in concrete terms, and resolves the relationship with the enterprise contract: what "99.9% uptime, undefined" must be defined as, and why the internal objective must be tighter.

### 3. The budget policy

- **0** — Defines a budget with no consequence attached.
- **1** — States that releases stop when the budget is exhausted, with no detail on who agrees or how it restarts.
- **2** — Writes a policy with the consequence, the decision maker, the window over which it recovers, and a stated exception process — and explains why the exception process must exist and must be used rarely.
- **3** — Also applies the policy to the situation in front of them: whether the risky migration should ship inside the six-week deadline given the current budget, what the policy says if the budget is exhausted in week three, and who makes that call.

### 4. Alerting

- **0** — Alerts on any error, or on the budget being exhausted.
- **1** — Proposes burn-rate alerting without specifying windows or thresholds.
- **2** — Specifies multi-window burn-rate alerts with concrete rates and windows, says which page and which raise a ticket, and explains the short-window confirmation.
- **3** — Also derives at least one threshold from the chosen objective rather than copying a standard table, and states what is deliberately not alerted on, with the reason.

### 5. Using it on the organisational problem

- **0** — Does not connect the SLO work to the 60% unplanned work or the retention risk.
- **1** — Mentions that SLOs will help prioritise reliability work.
- **2** — Explains the mechanism: a budget gives reliability work a currency that appears on the same ledger as features, so toil and fragility have a cost rather than being an engineering preference.
- **3** — Also names what SLOs will not fix, is explicit that an exhausted budget is a statement about the system rather than about the person who shipped on the 11th, and identifies the failure mode where a budget policy becomes a blame instrument and how to prevent it.

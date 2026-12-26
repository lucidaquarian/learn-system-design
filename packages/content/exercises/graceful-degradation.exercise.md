## Prompt

You own a food-delivery platform. Peak is Friday 18:30–20:30 and runs at 3.5
times the daily mean. Twice in the last quarter a regional surge pushed a
region to roughly twice its provisioned capacity for about 40 minutes, and both
times the whole region became unusable rather than partly usable.

The request mix at peak, per second, for one region:

| Path                           | Rate  | Cost               | Notes                                |
| ------------------------------ | ----- | ------------------ | ------------------------------------ |
| browse restaurants             | 4,200 | 25 ms, cacheable   | personalised ranking adds 180 ms     |
| menu page                      | 2,900 | 15 ms, cacheable   | per-restaurant, changes hourly       |
| place order                    | 310   | 900 ms             | calls payment, dispatch, restaurant  |
| order tracking (polling)       | 6,100 | 12 ms              | clients poll every 3 s while waiting |
| courier location updates       | 2,400 | 8 ms, writes       | needed for tracking to be correct    |
| restaurant partner dashboard   | 180   | 300 ms             | restaurants accept and reject orders |
| analytics export (partners)    | 4     | 40 s, holds worker | scheduled by partners, any time      |

Design the degradation and load-shedding strategy for a region at twice its
capacity. State your assumptions, and derive any number your argument depends
on.

## Rubric

### 1. The ranked list

- **0** — No ranking, or a ranking with no reasoning.
- **1** — Ranks the paths plausibly but without saying what each looks like when degraded.
- **2** — Ranks every path, states the degraded form of each — off, cached, generic, reduced — and justifies the order from what the business loses rather than from what is technically easiest.
- **3** — Also resolves the hard cases explicitly: that the partner dashboard is low-volume and absolutely critical because a rejected order is worse than a slow one, and that courier updates are a write path whose loss silently corrupts the tracking that depends on it.

### 2. Shedding mechanism and signal

- **0** — Proposes shedding without saying where or on what signal.
- **1** — Sheds at the service, on CPU.
- **2** — Admits or refuses at the edge before real work, sheds on queue depth or in-flight concurrency with a reason, and states the cost of a rejection against the cost of a timeout for at least one path.
- **3** — Also derives the shedding threshold from the numbers given: what the region's capacity is in cost-weighted terms, what 2× means for each path, and what has to be refused for the remainder to fit.

### 3. Prioritisation

- **0** — Treats all traffic equally, or sheds by endpoint without a class.
- **1** — Defines priority classes but does not say where a request is classified.
- **2** — Classifies at the edge, carries the class explicitly, specifies which classes are shed in which order, and reserves an allowance for health checks and control traffic with the reason.
- **3** — Also handles the polling problem: 6,100 requests a second of tracking polls is the largest single source of load, and the right move is partly a client change — longer intervals, server-directed back-off — which must be designed for before the incident, not during it.

### 4. Degraded responses

- **0** — Everything over the line is rejected.
- **1** — Mentions caching or fallbacks without saying which path gets which.
- **2** — Specifies the degraded response per path — unpersonalised ranking, a stale menu, a reduced result count — and says for each whether staleness is acceptable and why that is a judgement about the field rather than the service.
- **3** — Also makes the brownout argument on at least one path and says where it would be wrong: dropping personalised ranking for everyone is a good trade, and degrading every order placement would not be.

### 5. Visibility and reversal

- **0** — No mention of how an operator sees the degraded state.
- **1** — Logs when degradations are applied.
- **2** — Emits a metric per degradation named after the feature, exposes the degraded state in the response, and explains why the usual dashboard will otherwise show the incident as an improvement.
- **3** — Also specifies expiry or automatic reversal for every manual switch, says which degradations should be automatic and which must stay a human decision, and names the business metric that is the authority on whether the region is actually serving.

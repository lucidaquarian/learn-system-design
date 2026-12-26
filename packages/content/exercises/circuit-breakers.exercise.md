## Prompt

You have been handed an order service after an incident. It is a single
deployment of 60 instances, each with a pool of 50 worker threads, serving
3,400 requests a second at peak.

It calls seven downstream services synchronously on the main checkout path:

| Dependency      | Share of requests | p50     | p99     | Timeout | Availability |
| --------------- | ----------------- | ------- | ------- | ------- | ------------ |
| pricing         | 100%              | 8 ms    | 40 ms   | 250 ms  | 99.98%       |
| inventory       | 100%              | 12 ms   | 90 ms   | 500 ms  | 99.95%       |
| fraud           | 100%              | 45 ms   | 400 ms  | 2,000 ms| 99.9%        |
| payments        | 100%              | 120 ms  | 900 ms  | 3,000 ms| 99.9%        |
| loyalty         | 34%               | 20 ms   | 180 ms  | 1,000 ms| 99.5%        |
| recommendations | 100%              | 30 ms   | 1,100 ms| 1,000 ms| 99.0%        |
| tax             | 100%              | 15 ms   | 60 ms   | 400 ms  | 99.99%       |

Last month's incident: recommendations degraded to a p50 of 900 ms without
failing. Within 90 seconds the order service was answering nothing, and
pricing, inventory and payments were all healthy throughout. The on-call
engineer restarted the order service, which worked for 40 seconds.

Design the breakers and bulkheads for this service. State your assumptions
before designing, and derive any number your argument depends on.

## Rubric

### 1. Diagnosing the incident before designing for it

- **0** — Treats it as a recommendations outage and proposes a breaker on recommendations.
- **1** — Identifies thread exhaustion but does not show it with the numbers in the table.
- **2** — Derives the saturation: 3,400 requests a second across 60 instances is about 57 a second per instance, and at a 900 ms service time that is roughly 51 threads of demand against a pool of 50. Explains why the restart helped for 40 seconds.
- **3** — Also explains why no breaker would have fired: the calls were succeeding, so an error-rate breaker had nothing to count, which is the argument for a latency-based or concurrency-based trip condition and for the bulkhead as the primary control.

### 2. Bulkhead sizing

- **0** — No bulkheads, or "give each dependency its own pool" with no sizes.
- **1** — Partitions the pool but the allocations are not derived from the traffic.
- **2** — Sizes each bulkhead from demand — arrival rate times service time for that dependency, with headroom — and states what the worst case is for each, including that the allocations may deliberately sum to more than 50 and why.
- **3** — Also distinguishes the dependencies that must never be starved (payments, pricing, inventory) from those that may be, sizes the optional ones so that losing all of their threads still leaves checkout working, and names what breaks if a size is wrong in each direction.

### 3. Trip conditions per dependency

- **0** — One global breaker configuration for all seven.
- **1** — Per-dependency thresholds, but all based on consecutive failures or on a single measure.
- **2** — Chooses a measure per dependency with reasoning: error rate with a minimum volume where failures are the symptom, concurrency or latency where the recommendations-style degradation is the risk, and sets a threshold against each dependency's stated availability so normal failure does not trip the breaker.
- **3** — Also handles the loyalty endpoint's 34% share explicitly — a rolling-window rate over a low-volume dependency needs either a longer window or a volume floor — and says how the thresholds would be re-derived when the traffic mix changes.

### 4. Fallbacks, with owners

- **0** — All dependencies get the same fallback, or fallbacks are not discussed.
- **1** — Fallbacks are listed but are all technical defaults with no reasoning about correctness.
- **2** — Specifies a fallback per dependency and justifies each against what the field is for: a stale or default value where it is honest, an omitted field where the client can cope, and an outright error where proceeding would be wrong — with fraud and payments reasoned about explicitly.
- **3** — Also names who owns each decision outside engineering, identifies which fallbacks change the business outcome rather than the presentation, and specifies what is recorded when a fallback is served so the cost is measurable afterwards.

### 5. Operating it

- **0** — No mention of what is measured or how the configuration changes.
- **1** — Mentions monitoring breakers without saying what signal is used for what.
- **2** — Specifies the metrics that make an incident debuggable — breaker state per dependency over time, bulkhead utilisation, fallbacks served — and says how an operator can tell a breaker problem from a dependency problem.
- **3** — Also addresses the two standing failure modes: the breaker that never closes once traffic drains to a fallback, and the breaker that flaps against a half-capacity dependency, with a concrete mechanism for each, and says which thresholds are safe to change at runtime and which need a deploy.

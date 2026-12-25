## Prompt

A payments company runs 34 services on Kubernetes. Services find each other
through cluster DNS and a `Service` per workload. Each service uses one of
three HTTP client wrappers — `httpkit` in Go (18 services), `rpc-java` (11),
and whatever each of the 5 Python services chose.

Three things happened last quarter.

1. A dependency returned 503s for 90 seconds. Four Go services retried three
   times with no jitter; two Java services retried five times. The dependency
   stayed down for 25 minutes.
2. A compliance audit asked which service-to-service traffic is encrypted. The
   answer took two weeks to produce and was "most of it".
3. A latency incident took 70 minutes to diagnose because requests could not be
   followed across services. Two services propagate a trace header; the rest do
   not.

The platform team is three people. They propose adopting a service mesh across
all 34 services this quarter, and have been asked to justify it.

Write the recommendation. State the assumptions and any numbers your argument
depends on that the prompt does not supply.

## Rubric

### 1. Reading the three incidents

- **0** — Treats all three as "the mesh fixes it" without analysis.
- **1** — Describes the incidents without saying what each one demands.
- **2** — Separates them: the retry storm is a policy-consistency problem, the audit is an encryption-by-default problem, and the diagnosis time is a telemetry problem — and notes that only the first two are specifically about the network path.
- **3** — Also names a non-mesh fix for at least one of them and says what it would and would not cover — for example consolidating the Go services onto one wrapper version, which addresses 18 services and leaves 16.

### 2. The cost side, quantified

- **0** — Mentions no cost, or asserts the mesh is free.
- **1** — Lists costs qualitatively.
- **2** — Estimates the latency added, by reasoning from hops per request and a stated per-proxy cost, and estimates the resource cost by proxy count — and says what the team would need to measure to replace the estimate.
- **3** — Also treats the control plane as a production dependency with its own failure behaviour, upgrades and version skew, and relates that to a three-person platform team.

### 3. Scope and sequencing

- **0** — All 34 services at once, or nothing.
- **1** — Proposes a phased rollout without a criterion for the phases.
- **2** — Starts with mutual TLS and telemetry, defers traffic policy, and justifies that order — those two have the clearest payoff and the smallest blast radius, and policy is better configured once the proxies are understood.
- **3** — Also names the first cohort of services and why, and states what would have to be true before the next cohort — including a result that would stop the rollout.

### 4. Discovery, separately from the mesh

- **0** — Conflates discovery with the mesh, or does not mention it.
- **1** — Notes that discovery already works.
- **2** — States that cluster DNS plus a `Service` is already server-side discovery and is not among the three problems, so discovery is not a reason to adopt the mesh here.
- **3** — Also identifies what the mesh changes about discovery anyway — load balancing moves from connection-level to request-level, which matters for long-lived HTTP/2 connections — and whether that is worth anything to this system.

### 5. The alternative, argued fairly

- **0** — No alternative considered.
- **1** — Names an alternative and dismisses it.
- **2** — Develops the shared-library alternative properly: what it costs in three languages, who maintains it, and how a version is rolled out across 34 services — and concludes with a reason rather than a preference.
- **3** — Also identifies the specific fact that decides between them in this system — three languages and five Python services nobody standardised — and says which way it points and what evidence would change the answer.

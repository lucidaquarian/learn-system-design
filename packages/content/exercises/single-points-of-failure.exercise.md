## Prompt

Below is the deployment of a mid-sized internal system. Audit it.

One public hostname, with a single DNS A record managed by hand. A cloud load
balancer in one region. Six application instances across two availability zones
in that region, all running the same container image, deployed by a pipeline
that rolls out to all six at once after a green test run. A Redis cluster of
three nodes in one of the two zones, used as a read-through cache and also as
the lock service for a nightly reconciliation job. A Postgres primary with one
streaming replica in the other zone, failed over manually by whoever is on call.
A secrets manager every instance reads at startup. A wildcard TLS certificate
renewed by a cron job on a jump host that one engineer set up two years ago.

Produce the audit.

1. List every single point of failure you can find, each with the blast radius
   of its loss — what stops working, what keeps working, and what the user sees.
2. For each component that looks redundant, say whether it actually is, and name
   the failure domains its copies share.
3. Pick the three worst findings and justify the ordering. Severity is
   likelihood times blast radius, not how alarming the component sounds.
4. For each of the three, propose a remedy with its cost, and say what new
   failure mode the remedy introduces.
5. Name at least one finding you would deliberately leave as it is, with the
   reasoning that makes leaving it a decision rather than an oversight.

## Rubric

### 1. Finding the single points of failure

- **0** — Lists fewer than three, or lists components without saying what their loss does.
- **1** — Finds the obvious ones (the DNS record, the Postgres primary) with blast radius described only in general terms.
- **2** — Produces a systematic list covering the request path and the supporting services, each with a concrete blast radius including what keeps working.
- **3** — Also finds the ones that are not boxes on the diagram: the deploy pipeline that reaches all six instances at once, the secrets manager every instance depends on at startup, the certificate renewal cron, and the engineer who is the only person who knows how it works.

### 2. Redundancy that is not redundancy

- **0** — Accepts every component with more than one copy as redundant.
- **1** — Questions one arrangement, usually the Redis cluster confined to a single zone.
- **2** — Evaluates each apparently redundant component against the failure domains its copies share — zone, region, container image, deploy, configuration — and reaches a verdict on each.
- **3** — Also catches that the six instances share one build, so a bad image makes six copies irrelevant, and that the manual Postgres failover means the replica provides durability and read capacity but no write availability until a human acts.

### 3. Ordering by severity

- **0** — Presents findings unordered, or orders them by how dramatic each sounds.
- **1** — Orders them but with reasoning based only on blast radius or only on likelihood.
- **2** — Ranks the top three using both likelihood and blast radius, and defends the ordering against the obvious alternative ranking.
- **3** — Also distinguishes failures that degrade from failures that stop, and notices that the Redis cluster carries two unrelated jobs — cache and lock service — so its loss has a different and worse blast radius than a cache alone would.

### 4. Remedies and their costs

- **0** — Proposes remedies with no cost, or proposes rebuilding the system.
- **1** — Proposes a plausible remedy for each finding without saying what it costs or what it risks.
- **2** — Gives each remedy a build cost, an operating cost, and a named new failure mode it introduces.
- **3** — Also proposes at least one remedy that is procedural rather than architectural — staged rollout, a tested restore, certificate expiry monitoring, a second person who knows the system — and argues why that is the better value than the architectural alternative.

### 5. What to leave alone

- **0** — Treats every finding as something that must be fixed.
- **1** — Says some findings are lower priority without reasoning about cost.
- **2** — Names at least one finding to accept, with an argument comparing the expected cost of the outage to the cost of removal.
- **3** — Also specifies what accepting it requires in practice — the runbook, the monitoring, the stated downtime expectation, the review date — so the acceptance is recorded and revisitable rather than forgotten.

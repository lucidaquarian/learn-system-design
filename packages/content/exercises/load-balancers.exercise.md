## Prompt

You inherit a service running 12 instances behind a single managed layer 7
balancer in one region. It serves two kinds of traffic on the same hostname:
browser page requests, which are cheap and numerous (about 4,000 per second,
p99 40 ms), and a report-generation endpoint under `/reports`, which is rare
(about 20 per second) and expensive (p99 9 seconds, holding a database
connection throughout).

The balancer uses round robin. Sticky sessions are on, because the application
keeps the user's shopping basket in process memory. The health check is
`GET /healthz`, returning a static 200, checked every 30 seconds with a
threshold of two consecutive failures.

Three things have happened this quarter. Page latency spikes to several seconds
for a few minutes at a time, with no change in traffic. A rolling deploy
produced 900 errors in two minutes. And an instance that had lost its database
connection pool stayed in rotation for 40 minutes, failing every request it
received, until someone noticed.

Design the fix. Cover, in this order: the cause of each of the three incidents,
what you change about routing and the pool, what you change about health
checking and deploys, and what you would do about the balancer itself.

State your assumptions before designing anything. If you need a number the
prompt does not give you, derive it and show the derivation.

## Rubric

### 1. Diagnosing the three incidents

- **0** — Treats them as one problem, or attributes all three to capacity.
- **1** — Explains one of the three correctly.
- **2** — Explains all three: round robin sending page requests to instances already busy with reports; the deploy severing in-flight requests because nothing drains; and a static health check that cannot see a broken database connection pool.
- **3** — Also quantifies at least one — for example, that a 9-second report occupying an instance while round robin keeps feeding it page requests explains a multi-second p99 without any traffic change — and identifies which incident is most urgent and why.

### 2. Routing and pool changes

- **0** — No change, or adds instances without addressing distribution.
- **1** — Changes the algorithm without saying what it fixes.
- **2** — Moves to least connections so a busy instance stops being handed work, and separates `/reports` onto its own pool by path, using the fact that an L7 balancer can see the path.
- **3** — Also sizes the report pool from the given rate and duration (about 20 per second at 9 seconds each implies roughly 180 concurrent reports, so the pool size follows from per-instance concurrency), and says what happens when that pool is saturated.

### 3. Removing sticky sessions

- **0** — Keeps sticky sessions with no discussion.
- **1** — Notes that stickiness is a problem but proposes no migration.
- **2** — Moves the basket to a shared store or a signed token, explains that this is what makes draining and autoscaling non-lossy, and gives a migration path that does not log everyone out.
- **3** — Also states the new failure mode this introduces — the session store becomes a shared dependency — and says how it is made redundant or what degradation is acceptable when it is unavailable.

### 4. Health checking and deploys

- **0** — No change.
- **1** — Proposes a deeper health check without discussing the risk.
- **2** — Makes the routing check exercise a real dependency with a sensible interval and threshold, enables connection draining with a timeout longer than the slowest request, and sequences the deploy as drain, wait, replace, re-add.
- **3** — Also addresses the tension directly: a check deep enough to catch the broken pool could remove the whole fleet when a shared dependency fails, so it names the mitigation (a minimum healthy count, a separate deeper check for alerting, or both) and sets the drain timeout against the 9-second report rather than the 40 ms page.

### 5. The balancer itself

- **0** — Does not consider the balancer as a failure domain.
- **1** — Says a second balancer is needed without saying how traffic moves.
- **2** — Identifies what moves traffic between balancers, and that the mechanism determines recovery time — a TTL for DNS, seconds for anycast — and finds out which the provider uses.
- **3** — Also reasons about the region itself as the next failure domain up, and states what is in scope for this change and what is deliberately deferred, with the reason.

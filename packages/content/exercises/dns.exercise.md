## Prompt

You run a payments API served from two regions, `eu-west` and `us-east`, behind
a single name `api.example.com`. The record is a latency-based policy with
health checks, TTL 300 seconds, hosted at one managed DNS provider. Peak traffic
is 9,000 requests per second, about 70% of it from long-running server-side
clients rather than browsers; those clients are a mix of SDK versions, and at
least one widely used version resolves the hostname once at process start.

Two things happened last quarter. A regional failure took `eu-west` out for 22
minutes, and your dashboards showed European traffic still arriving at the dead
region for the first 9 of them. Separately, a planned migration of `us-east` to
new addresses left a trickle of traffic on the old load balancer for most of a
day, long after every TTL you could find had expired.

Design the fix. Cover, in this order: what each of the two incidents tells you
about where the delay actually came from, what you would change about how the
name is served and resolved, how you would carry out the next address migration
so that it ends at a time you can predict, and what you would monitor to know
whether any of it worked.

State your assumptions before designing anything. If you need a number the
prompt does not give you, derive it and show the derivation.

## Rubric

### 1. Diagnosing the failover delay

- **0** — Treats the 9 minutes as unexplained, or blames the health check without evidence.
- **1** — Identifies the TTL as the cause but does not reconcile 300 seconds with 9 minutes.
- **2** — Notes that 9 minutes exceeds one TTL and reasons about why: resolvers that clamp or round TTLs, clients that cache beyond them, and connections already established to the failed region.
- **3** — Also separates the two populations — browser traffic, which expires roughly on schedule, and SDK clients that resolved once at startup and will never re-resolve — and says which of the 9 minutes belongs to each.

### 2. Diagnosing the day-long tail

- **0** — Attributes it to slow propagation between name servers.
- **1** — Suspects a client that caches indefinitely but offers no way to confirm it.
- **2** — Identifies resolve-once-at-startup clients as the only explanation consistent with "long after every TTL expired", and names a way to confirm it from the old balancer's logs.
- **3** — Also states the general principle that a TTL binds caches that honour it and nothing else, and draws the design conclusion: a migration cannot be finished by DNS alone.

### 3. What changes about how the name is served

- **0** — No change, or a change with no stated effect on either incident.
- **1** — Lowers the TTL without discussing its cost or its limits.
- **2** — Makes a reasoned TTL choice against the query-rate and failover-time trade-off, and adds a second independent DNS provider with both NS sets published, saying what that buys.
- **3** — Also recognises that DNS cannot meet a fast failover requirement for this traffic mix, and proposes something that does not depend on client resolution behaviour — an anycast address, a regional entry point that proxies, or a client-side policy — with its cost stated.

### 4. The migration plan

- **0** — Changes the record and waits.
- **1** — Lowers the TTL in advance but does not say how far in advance or why.
- **2** — Lowers the TTL at least one old TTL before the change, keeps the old addresses serving until measured traffic reaches zero, and defines the condition for decommissioning them.
- **3** — Also handles the clients that will never re-resolve: a deadline, a forced client upgrade, keeping the old address answering behind a redirect or proxy, or an explicit decision to break them, with the consequence named either way.

### 5. Knowing whether it worked

- **0** — No signals.
- **1** — Names metrics without thresholds or a decision they feed.
- **2** — Measures the things the incidents exposed: traffic to the old addresses over time, failover completion time against the TTL, and per-region error rate, each with a threshold.
- **3** — Also instruments the resolution path itself — query volume per record as a proxy for cache behaviour, and resolution failures seen by clients — and says what would make them roll back mid-migration.

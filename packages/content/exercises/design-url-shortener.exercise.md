## Prompt

A marketing platform runs its own shortener for customer campaigns. Current
numbers: 4 million links created a day across 90,000 customer accounts, and
3.1 billion follows a day. The follow distribution is extreme — on any given
day, 2% of links take 70% of the follows, and a campaign link typically takes
80% of its lifetime traffic within six hours of being created.

Three things are now broken or demanded.

1. Customers are complaining that click counts in the dashboard are "roughly
   half" what their own landing-page analytics report.
2. The abuse team needs any link disabled within 60 seconds of a decision,
   worldwide.
3. Sales has sold a feature: vanity domains, so `go.customer.com/spring` resolves
   through the same system, and customers may choose the alias.

The current design: one regional deployment, a single Postgres table keyed on a
six-character base62 encoding of a global counter, a read-through cache with a
24-hour time-to-live, and 301 redirects.

Diagnose the first complaint, then give the design you would run. Derive any
number your argument depends on, and state your assumptions before designing.

## Rubric

### 1. Diagnosing the count shortfall

- **0** — Attributes it to sampling, bots, or a bug in the counter with no mechanism.
- **1** — Suspects caching but does not locate it.
- **2** — Identifies the 301 as the cause: browsers cache the permanent redirect, so repeat follows never reach the service, and names why the shortfall is roughly half given that most links are followed more than once.
- **3** — Also predicts the shape of the error rather than only its size — that the undercount is worst for the most-followed links and for returning visitors, so the dashboard is most wrong exactly where customers look hardest.

### 2. Numbers that drive the design

- **0** — No arithmetic.
- **1** — Converts daily totals to per-second rates and stops.
- **2** — Derives the follow rate (about 36,000 per second mean, with a stated peak factor), the create rate, the five-year storage, and the cache working set implied by "2% of links take 70% of follows" — each with a consequence attached.
- **3** — Also computes what moving from 301 to 302 does to the request rate, shows that it is affordable because the added requests are cache hits, and sizes the cache tier against that new figure rather than the old one.

### 3. Meeting the 60-second global disable

- **0** — Proposes deleting the row, with no path for cached copies.
- **1** — Switches to 302 without addressing the service-side cache or multiple regions.
- **2** — Switches to 302 so every follow reaches the service, bounds the service cache time-to-live for the disable path — a short tenancy, an explicit invalidation, or a deny-list consulted on every hit — and states the worst-case disable time the design actually achieves.
- **3** — Also reasons about the one-way door: any 301 already issued is uncontrollable forever, so names what is done about links already in the wild, and whether a transition period is needed.

### 4. Vanity domains and customer-chosen aliases

- **0** — Treats the alias as another generated key.
- **1** — Adds a uniqueness constraint without considering the domain dimension.
- **2** — Scopes the alias to its domain so that uniqueness is per domain rather than global, keeps creation an atomic claim, and handles the certificate and routing question that a customer-controlled hostname raises.
- **3** — Also names the reserved-word and impersonation surface a customer-chosen alias opens on a shared default domain, and says how the counter-based keyspace and the alias namespace coexist without one shadowing the other.

### 5. The bottleneck and the failure mode

- **0** — No bottleneck named.
- **1** — Names a component without a saturation argument.
- **2** — Walks the path, identifies the cache tier and the cold-cache database read as the binding constraint given the six-hour campaign burst, proposes coalescing and negative caching, and says what degrades rather than fails when the cache is lost.
- **3** — Also names what the fix promotes to being the next bottleneck — for example the cross-region replication lag once read replicas are added, with the 404-on-a-fresh-link consequence spelled out — and the metric that would show it.

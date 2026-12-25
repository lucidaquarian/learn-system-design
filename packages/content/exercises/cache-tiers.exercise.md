## Prompt

You have joined a retail company that sells event tickets. Nobody can tell you
how old a price on the site can be. Here is what you can establish from the
code and the configuration:

- Fastly sits in front of everything, with a 15-minute expiry on
  `/event/{id}` and a purge API that the deploy pipeline calls but no
  application code does.
- An Nginx proxy in each region caches the same path for 5 minutes. It was
  added during an incident 18 months ago and is not mentioned in any runbook.
- The rendering service caches the event object in Redis for 10 minutes, and
  deletes that key on write.
- The pricing service, which the rendering service calls, caches price rows in
  its own in-process memory for 120 seconds, with no invalidation at all.
- The browser receives `Cache-Control: max-age=60`.

Last week, a flash sale price went live and the company honoured a stale price
for 40 minutes of sales. A director asks you for a number: how stale can a price
be, worst case?

Produce that number with the reasoning behind it, then propose a design that
makes it both smaller and knowable. Say what you would delete, not only what you
would add.

State your assumptions before you design. If you need a number the prompt does
not give you, derive it and show the derivation.

## Rubric

### 1. Deriving the worst case

- **0** — Quotes the longest single expiry, or gives a number with no working.
- **1** — Adds the expiries without explaining why they add.
- **2** — Derives the worst case by composing the tiers — each one can refill from a copy that is already near the end of its own life — and shows the arithmetic, including the in-process price cache that has no invalidation at all.
- **3** — Also distinguishes the worst case from the typical case, and identifies which single tier contributes most, so the first fix is chosen by size rather than by ease.

### 2. The tier nobody owns

- **0** — Treats all five tiers as equivalent.
- **1** — Notes that the Nginx layer is undocumented.
- **2** — Argues from evidence that the regional proxy may no longer earn its place — it duplicates the CDN's role, nothing invalidates it, and the incident that produced it is 18 months gone — and proposes removing it rather than adding compensating machinery.
- **3** — Also says how to establish that safely: what to measure before removing it, what would indicate it is still carrying real load, and what the rollback is.

### 3. Invalidation that reaches

- **0** — Proposes shorter expiries only.
- **1** — Proposes calling the purge API without addressing delivery or failure.
- **2** — Designs a path that invalidates on a price write rather than on deploy, treats purge as a request that can fail, keeps a bounded expiry behind it, and states plainly that the in-process cache and the browser copy cannot be reached at all.
- **3** — Also proposes a structural answer for the unreachable tiers — a version in the price key or URL, or a short expiry justified by measured traffic — rather than hoping 60 seconds is small enough.

### 4. Choosing the target number

- **0** — No target, or "as fast as possible".
- **1** — Picks a number with no reasoning.
- **2** — Proposes a staleness budget derived from the business: what a wrong price costs during a flash sale against what each tier saves, with the cost of the tighter budget stated in origin load.
- **3** — Also separates the classes of data — a price, a description, an image — and gives each its own budget, rather than making every object pay for the strictest one.

### 5. Making it knowable

- **0** — No way to answer the director's question next quarter.
- **1** — Suggests documenting the expiries.
- **2** — Proposes mechanism rather than documentation: age and cache headers on in production, the record's version in the response body, and a synthetic check that writes a price and measures when each tier reflects it.
- **3** — Also makes the number a monitored property with an alert when observed staleness exceeds the budget, so the next regression is found by the system rather than by a director.

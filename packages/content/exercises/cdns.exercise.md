## Prompt

You run a retail site from a single region in Virginia. Half your traffic is
from South East Asia, and those users see a first contentful paint of about
2.4 seconds against 0.6 for users in North America. The pages are
server-rendered. Every page includes a header with the signed-in user's name and
basket count.

Catalogue data changes constantly: prices from a pricing service, stock levels
every few minutes, and roughly 200 product edits a day from the merchandising
team, who expect to see their changes on the live site within a minute.

You have been asked to put a CDN in front of it. Design the change.

Cover, in this order: what you cache and under what key, what lifetimes you set
and how changes propagate, how the personalised header is handled, and what you
measure to know whether it worked.

State your assumptions before designing anything. If you need a number the
prompt does not give you, derive it and show the derivation.

## Rubric

### 1. What is cached, and the key

- **0** — Caches everything, or nothing, with no key discussion.
- **1** — Separates static assets from pages but does not discuss the cache key.
- **2** — Caches static assets and public catalogue pages, states the key explicitly, and excludes the things that must not be cached — anything carrying `Set-Cookie`, anything authenticated.
- **3** — Also addresses query-string handling (which parameters belong in the key and which should be stripped, such as tracking parameters), and says what would happen if that were got wrong in each direction.

### 2. Lifetimes and propagation

- **0** — One TTL for everything, or no TTLs stated.
- **1** — Sets different TTLs for assets and pages without connecting them to the change rates in the prompt.
- **2** — Sets short TTLs with background revalidation for catalogue pages, long immutable TTLs for versioned assets, and shows how the one-minute merchandising expectation is met — whether by TTL, by purge on publish, or by both.
- **3** — Also distinguishes shared-cache lifetime from browser lifetime and says why, and tags responses so a product edit can purge what it affects rather than purging broadly or waiting.

### 3. The personalised header

- **0** — Leaves the personalised header in the cached page, or abandons caching because of it.
- **1** — Notices the conflict but proposes only "do not cache pages".
- **2** — Separates the cacheable shell from the personal fragment — fetched client-side, or composed at the edge — so the page itself stays shared, and states what the user sees in the moment before the personal part arrives.
- **3** — Also reasons about the failure mode of getting this wrong (one user's name and basket served to another), and names a safeguard that would catch it before users do.

### 4. The uncacheable traffic

- **0** — Ignores the requests that cannot be cached.
- **1** — Notes they go to the origin.
- **2** — Keeps them routed through the CDN and explains the benefit — TLS terminating near the user and a warm connection on the long leg — in terms of round trips saved for a Singapore user.
- **3** — Quantifies it from a stated round-trip figure, and identifies which of the remaining round trips are serial and therefore actually on the critical path.

### 5. Measurement and rollout

- **0** — No measurement.
- **1** — Says they will watch the hit rate.
- **2** — Names the measures that would show success or failure — hit rate by content type, origin request volume, and latency split by region — and gives a rollout that can be reversed.
- **3** — Also states in advance what result would mean the change should be rolled back, and names one measure that would catch a correctness failure rather than a performance one.

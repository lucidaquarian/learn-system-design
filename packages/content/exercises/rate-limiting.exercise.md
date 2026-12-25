## Prompt

You own a public API for a document platform. It is served by 24 gateway
instances behind a load balancer, in two regions, and it currently has no rate
limiting at all.

The traffic, measured over the last 30 days:

- 190 million requests a day, peaking at 4,800 requests per second.
- 6,200 paying tenants. The largest sends 22% of all requests; the median tenant
  sends 900 requests a day.
- Three endpoint classes. `GET /documents/{id}` is 71% of traffic and costs
  about 4 ms of database time. `POST /search` is 11% and costs 40 ms at the
  median and 2.5 seconds at its 99th percentile. `POST /exports` is 0.3%, takes
  40 seconds, and holds a worker for all of it.
- 14% of traffic is unauthenticated: the login endpoint and a public preview
  endpoint. Last month, a credential-stuffing run against login came from
  11,000 distinct addresses.

Two things forced the work. A single tenant's misconfigured backfill job
saturated the search cluster for 40 minutes last quarter, and the contract
being negotiated with the largest customer now has a rate limit written into
it, so whatever you build is about to be a promise with a lawyer attached.

Design the rate limiting for this API. State your assumptions before designing,
and derive any number the prompt does not supply that your argument depends on.

## Rubric

### 1. Assumptions and derived numbers

- **0** — No assumptions stated; no arithmetic.
- **1** — States assumptions but the design rests on numbers that are never derived.
- **2** — States assumptions about growth and traffic mix, and derives the figures the design needs — per-instance request rate at 4,800 per second over 24 gateways, what the largest tenant's 22% works out to per second, or how much database time the search endpoint represents at peak.
- **3** — Also derives the figure that decides the hard part: what one tenant can consume at its own limit, in database seconds per second, and compares it with the cluster's capacity to show whether the proposed limit actually prevents the incident that triggered the work.

### 2. Choosing the algorithms, and saying what each promises

- **0** — Names one algorithm with no reasoning, or proposes "rate limiting" without an algorithm.
- **1** — Picks a reasonable algorithm but does not say what a caller may do in the worst second under it.
- **2** — Picks per endpoint class with justification — for example a token bucket for the read endpoint so bursty clients are tolerated, and a tighter mechanism for search and exports — and states the worst-case burst each permits.
- **3** — Also addresses the fixed-window boundary explicitly, either by not using one or by showing why doubling the limit across a boundary is acceptable for that class, and says what the contracted customer's limit must mean given the chosen algorithm.

### 3. Pricing requests that are not equal

- **0** — One limit in requests per second for all three endpoint classes.
- **1** — Separate request-count limits per endpoint, with no reasoning about cost.
- **2** — Limits the expensive endpoints by a unit that tracks their cost — database milliseconds, rows scanned, worker-seconds, concurrent exports — and explains how that unit is measured or estimated at admission time.
- **3** — Also handles the fact that search cost is only known after the fact: charges an estimate up front and reconciles, or caps concurrency rather than rate for exports, and says what the client experiences in each case.

### 4. Where the counter lives, and what happens when it fails

- **0** — Does not address the 24 instances; assumes one counter with no cost.
- **1** — Chooses shared or local but does not state the cost of the choice.
- **2** — Makes a defensible choice between an exact shared counter and approximate local buckets with periodic reconciliation, states the latency it adds or the drift it permits, and specifies the fail-open or fail-closed behaviour when the counter store is unreachable.
- **3** — Also handles the two regions: says whether limits are global or per-region, what that means for a contractual limit, and why the cross-region coordination is or is not worth paying for.

### 5. The caller's experience, and the contract

- **0** — Rejections are a bare 429, or the response is not discussed.
- **1** — Returns 429 with a Retry-After but does not connect the response to client behaviour.
- **2** — Specifies the response — status, `Retry-After`, limit headers on successful responses too — explains how a well-behaved client uses them to slow down before it is refused, and notes the retry amplification that follows from omitting them.
- **3** — Also writes the sentence that could go in the contract, naming the algorithm and the burst alongside the rate, and says what it would commit to for the unauthenticated endpoints, where the limit must stop an attack without locking out a legitimate office behind one address.

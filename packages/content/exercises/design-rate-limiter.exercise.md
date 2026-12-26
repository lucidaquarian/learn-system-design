## Prompt

A payments platform exposes a public API. It runs 600 gateway instances across
three regions, peaking at 450,000 requests a second. There are 120,000 merchant
accounts; the largest single merchant is 14% of all traffic.

Four limits are in force today, all evaluated against one shared counter cluster:

1. 20,000 requests a minute per merchant (contractual, named in the pricing
   page).
2. 300 requests a minute per merchant per endpoint.
3. 10 failed authentication attempts per 15 minutes, per source address.
4. 5 refund calls a second per merchant.

Two things happened last quarter. In July the counter cluster had a 9-minute
partial outage; the gateways failed open, and the refund endpoint processed a
duplicate batch that took three days to unwind. In September a single merchant
was consistently refused at around 6,000 requests a minute against its 20,000
limit, and the support thread ran for two weeks before anyone found the cause.

Produce the design you would run. State your assumptions, derive the figures
your argument needs, and give a per-limit failure policy.

## Rubric

### 1. Diagnosing the September under-limiting

- **0** — Blames the merchant's client, or proposes raising the limit.
- **1** — Suspects the counter without identifying a mechanism.
- **2** — Identifies a per-instance allowance that does not match where the merchant's traffic actually lands — static division, or local counters whose sync interval is long relative to the merchant's burst — and explains why the merchant sees roughly a third of its entitlement.
- **3** — Also explains why it took two weeks: the refusal is correct from each instance's point of view, so nothing logs an error, and the symptom only appears when per-instance admission is compared against the global count.

### 2. Numbers that drive the design

- **0** — No arithmetic.
- **1** — Computes a request rate and stops.
- **2** — Derives counter operations per second from 450,000 requests and four limits, sizes active-key state, and states the latency budget a shared counter consumes at this rate — each with a consequence.
- **3** — Also computes what the largest merchant alone contributes to one counter key, shows that it is a hot partition independent of shard count, and uses that to justify key splitting with a stated boundary error.

### 3. Where each counter lives

- **0** — One mechanism for all four limits.
- **1** — Splits centralised and local but without tying the split to what each limit is for.
- **2** — Puts the contractual per-merchant limit and the refund limit on a strongly consistent shared counter, the broad protective limits on local counters with a stated sync interval and overshoot bound, and justifies each by the consequence of being wrong.
- **3** — Also handles the three-region case explicitly: whether the contractual limit is global or per region, what cross-region reconciliation would cost in latency, and which answer the pricing page's wording actually commits the company to.

### 4. The per-limit failure policy

- **0** — A single global policy, or none.
- **1** — States open or closed per limit with no reasoning.
- **2** — Gives a policy per limit with the reasoning: the authentication limit fails closed because failing it open is the breach, the protective limits fail open to a conservative local fallback rather than to no limit, and the refund limit fails closed or defers — and explicitly connects the refund choice to the July incident.
- **3** — Also says where the policy is written and how it is reviewed, and names what the gateway does with the counter store as a dependency — timeout, circuit breaker, and what the limiter's own latency does to every request when the store is slow rather than down.

### 5. Caller-facing behaviour and operability

- **0** — Refusals carry no information; no metrics named.
- **1** — Returns 429 with a Retry-After, nothing further.
- **2** — Returns the limit, remaining allowance and reset time, scatters Retry-After with jitter, and names the metrics that would have caught September — admitted and refused counts per merchant per instance, compared against the global count.
- **3** — Also proposes the alert that fires on the gap between global and per-instance admission, states a threshold, and says which limits are safe to change at runtime and which are a contract change.

## Prompt

A delivery marketplace sends notifications to three audiences from one service:
customers (18 million), couriers (400,000) and restaurants (90,000). Volume is
2.4 billion notifications a month, and it is extremely bursty — a city-wide
promotion can address 900,000 customers in one event.

Four categories are in use.

1. **Order status** — "your courier is two minutes away". Push, high priority,
   useful for about 90 seconds and worthless after that.
2. **Courier dispatch offers** — push and SMS, must reach the courier within 3
   seconds or the offer is reassigned.
3. **Marketing** — email and push, subject to unsubscribe law.
4. **Security** — login codes and password resets, by SMS and email.

Three incidents last quarter. A retry loop sent 40,000 customers the same
"order delivered" push eleven times. A promotional campaign went out to 12,000
customers who had unsubscribed, because the campaign tool read a cached copy of
the preference table. And during a regional SMS outage, dispatch offers queued
for 40 minutes and were then delivered all at once to couriers who had long
since gone offline.

Design the service. Derive the figures your argument needs, state assumptions,
and give a per-category policy table.

## Rubric

### 1. Numbers, including cost

- **0** — No arithmetic.
- **1** — Converts monthly volume to a mean rate and stops.
- **2** — Derives the mean and a defensible peak, sizes the burst from the 900,000-customer promotion, and includes per-channel cost — noting that SMS price is a design input rather than a footnote.
- **3** — Also derives the queue depth and drain time implied by the promotion against a stated provider ceiling, and uses that figure to argue for the priority scheme rather than asserting one.

### 2. The duplicate-push incident

- **0** — Blames the retry loop and proposes removing retries.
- **1** — Adds deduplication without saying what the key is derived from or how long it is held.
- **2** — Derives an idempotency key from the triggering event rather than from the send attempt, states the window it is held for and why that length, and explains why retries must stay.
- **3** — Also distinguishes deduplication from batching explicitly, and says which categories here may be batched and which may never be — with the reasoning, not just the list.

### 3. The unsubscribe breach

- **0** — Proposes being more careful.
- **1** — Says the cache should be shorter.
- **2** — Makes unsubscribe durable state consulted on the critical path in a single resolve stage, removes the campaign tool's ability to read preferences independently, and says what makes bypassing it structurally impossible rather than merely discouraged.
- **3** — Also addresses the paths nobody remembers — replays, backfills, a restore from backup, a batch job built before the rule existed — and names the check that would catch a regression before it reaches a user.

### 4. Per-category policy

- **0** — One policy for all four categories.
- **1** — A table with no reasoning.
- **2** — Gives channel, priority, expiry, batching and quiet-hours behaviour per category, with order status carrying a short time-to-live so it is discarded rather than delivered late, and security exempt from quiet hours and digesting.
- **3** — Also states which categories are exempt from which mechanism and who may change that, recognising that every product team believes their notification is urgent — so the exempt list needs an owner and a review, not just a value.

### 5. The SMS outage and late delivery

- **0** — Proposes retrying until it succeeds.
- **1** — Adds a circuit breaker with no expiry policy.
- **2** — Gives dispatch offers a time-to-live shorter than their usefulness so the queue discards rather than floods, isolates the SMS provider behind a breaker so other channels keep moving, and names the fallback channel for dispatch.
- **3** — Also says what the business-level recovery is — offers reassigned rather than redelivered — and names the metric and alert that would have shown the problem inside a minute, with the per-channel delivery rate rather than an aggregate.

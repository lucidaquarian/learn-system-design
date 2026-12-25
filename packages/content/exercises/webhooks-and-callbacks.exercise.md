## Prompt

You are adding webhooks to a payments product. Around 4,000 merchants will
register endpoints. Peak event rate is 1,200 events a second, concentrated on
weekday afternoons; a single merchant can account for 15% of it. Events include
`payment.succeeded`, `payment.refunded` and `dispute.opened`, and merchants will
use them to release goods, so a missed or misapplied event has a direct cost to
them.

You already know three things about the receiver population from the beta.
About 2% of endpoints are unreachable at any moment. A handful respond in more
than thirty seconds. And at least one integration was built by reading a sample
payload and matching on the message string.

Design the system. Cover, in this order: how an event gets from a payment
committing to a delivery attempt; the retry and failure policy, including when
you stop and what you tell the merchant; what the payload and headers contain
and why; and what you offer merchants so they can prove to themselves they have
missed nothing.

State your assumptions about payload size, concurrency per endpoint and storage
retention before you design anything. If you need a number the prompt does not
give you, derive it and show the derivation.

## Rubric

### 1. From commit to delivery attempt

- **0** — Sends the HTTP request from the request handler that took the payment.
- **1** — Uses a background worker but does not say how the event becomes durable.
- **2** — Writes the event in the same transaction as the payment, has a worker read from that store, and explains why the two must commit together.
- **3** — Also addresses throughput: a derived worker count or concurrency figure from the 1,200/s peak, and what happens to the backlog when the fleet falls behind.

### 2. Retry and failure policy

- **0** — Retries indefinitely at a fixed interval, or does not retry.
- **1** — Proposes exponential backoff without jitter, bounds or an end state.
- **2** — Gives a concrete schedule with jitter and a total giving-up horizon, a per-attempt timeout, and a disabled state with a route back.
- **3** — Also isolates per endpoint so the 15% merchant and the thirty-second endpoints cannot consume shared capacity, with a stated bound, and says how the merchant is told their endpoint was disabled through a channel that is not the broken one.

### 3. Payload, headers and signing

- **0** — Sends an unsigned payload, or signs a re-serialised body.
- **1** — Signs the body with a shared secret but omits the timestamp or the rotation story.
- **2** — Signs the raw bytes together with a timestamp, documents constant-time comparison and a staleness window, supports two active secrets, and includes a stable event id identical across retries.
- **3** — Also decides thin versus fat events with a reason, and includes a per-subject version so a receiver can order events itself.

### 4. What the receiver must do, and how you make that likely

- **0** — Assumes receivers are idempotent and ordered.
- **1** — States that receivers should deduplicate, without saying on what.
- **2** — Names the event id as the deduplication key, states that order is not guaranteed, and describes what the documentation and the sample code do to make the correct implementation the easy one.
- **3** — Also engages with the integration that matched on a message string: what that tells you about your payload contract, and what you can and cannot change now.

### 5. Letting a merchant prove nothing was missed

- **0** — Offers delivery statistics only.
- **1** — Offers a manual resend on request, with no self-service check.
- **2** — Offers a cursor-based change feed, says which of the two sources is authoritative, and describes the reconciliation a merchant would run.
- **3** — Also states the retention window for the feed and why that length, and what a merchant should do if they discover a gap older than it.

## Prompt

A ride-hailing company has one event backbone and five consumers of it. You
have been asked to write down, for each one, which delivery guarantee it has
today and which it should have.

- **Driver location** — 2,000 pings a second, published UDP-style by the driver
  app, consumed by the map service and the ETA model. A ping is superseded 4
  seconds later.
- **Trip completed** — 40 a second. Consumed by: the fare calculator (charges
  the rider's card through Stripe), the driver earnings ledger, the receipt
  emailer, and the data warehouse loader.
- **Surge price recalculated** — 1 a second per city, consumed by the pricing
  service, which keeps only the latest value per city.
- **Driver payout requested** — 3,000 a day, consumed by a worker that issues a
  bank transfer through a third-party API that supports an `Idempotency-Key`
  header.
- **Promo code redeemed** — 200 a second, consumed by a worker that decrements
  a per-code remaining count in Redis.

For each, state the guarantee you want, where it is enforced, and what a
duplicate and a loss would each cost. Then pick the two that most need work and
describe the change in enough detail that an engineer could implement it.

State your assumptions before you design. If you need a number the prompt does
not give you, derive it and show the derivation.

## Rubric

### 1. Naming the guarantee per path, not per system

- **0** — Gives one guarantee for the whole backbone, or names guarantees without saying what they promise.
- **1** — Varies by path but justifies it only by importance.
- **2** — Assigns a guarantee to each of the five and states for each what failure it is accepting: at-most-once for location pings because a ping is superseded in 4 seconds, at-least-once for everything with money or a customer in it.
- **3** — Also identifies the path where the guarantee depends on the consumer rather than the message — surge price is naturally idempotent because only the latest value per city matters, so duplicates are free there and the guarantee can be relaxed.

### 2. Idempotent by nature versus idempotent by key

- **0** — Treats all consumers as needing the same protection, or none.
- **1** — Mentions idempotency without distinguishing the two sources of it.
- **2** — Separates the naturally idempotent operations (set the surge price, write the latest location) from those that are not (charge a card, credit a ledger, decrement a Redis counter) and applies deduplication only to the second group.
- **3** — Also catches that the Redis decrement is the subtle one: it looks like a small write and is an increment in disguise, so a duplicate silently over-consumes the promo budget and no error is raised.

### 3. Where the guarantee stops

- **0** — Assumes the broker's guarantee covers the consumer's side effects.
- **1** — Notes that external calls are different without saying what to do.
- **2** — States that the Stripe charge and the bank transfer leave the broker's boundary, so the protection must be an idempotency key the provider honours, and uses the trip id or payout id as that key rather than a fresh UUID per attempt.
- **3** — Also addresses what happens when the provider's own deduplication window is shorter than the consumer's retry schedule, and proposes a local record of attempted payouts as the backstop.

### 4. Pricing both failures

- **0** — Does not compare the cost of a duplicate with the cost of a loss.
- **1** — Asserts that duplicates are bad without quantifying anything.
- **2** — Prices both sides per path with the prompt's numbers: a duplicated payout is 3,000-a-day scale and recovered by a phone call, a lost trip-completed event is unbilled revenue, a lost location ping is invisible within 4 seconds.
- **3** — Also makes a defensible call where the two costs are close, says what evidence would change it, and names a reconciliation that would catch the failure the design chose to accept.

### 5. The two changes, specified

- **0** — No concrete changes, or changes with no implementation detail.
- **1** — Picks two paths but describes the change only in outline.
- **2** — Specifies both well enough to implement: the key used, where the dedup record lives, how long it is kept, and what a second delivery actually does.
- **3** — Also states the deduplication window against the longest retry the system can perform, shows that one exceeds the other, and gives the metric that would reveal the protection silently failing.

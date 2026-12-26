## Prompt

You own the write path of a subscription billing service. Today it has three
endpoints and one consumer, and support handles roughly 30 duplicate-charge
tickets a month.

- `POST /subscriptions` — creates a subscription, charges the first period
  immediately through a card provider, and emails a welcome message. Called
  from a web form and from a mobile app. The mobile app retries on any 5xx or
  timeout, with backoff capped at 10 minutes.
- `POST /subscriptions/{id}/cancel` — sets the subscription to cancelled and
  issues a pro-rata refund.
- `POST /usage` — appends a usage record for metered billing. Called by eleven
  internal services, about 900 a second, over an at-least-once queue.
- A nightly **invoice worker** reads the day's usage records and writes one
  invoice per customer, then charges it.

The card provider supports an `Idempotency-Key` header with a 24-hour window.
Your queue deduplicates on message id for 5 minutes.

For each of the four, say whether it is already idempotent, and if not, design
the mechanism: who generates the key, what it identifies, where the record is
stored, what the window is, and what a retry receives in each state. Then say
what you would do about the 30 tickets a month while the work is in progress.

State your assumptions before you design. If you need a number the prompt does
not give you, derive it and show the derivation.

## Rubric

### 1. Classifying the four operations

- **0** — Applies one mechanism everywhere, or does not distinguish the four.
- **1** — Notices that some are safer than others without naming why.
- **2** — Separates them by whether the result is a function of the request alone: cancel is close to idempotent because it assigns a state, while create, usage append and the invoice charge all accumulate.
- **3** — Also catches that cancel is only *nearly* idempotent — the refund inside it is an accumulation, so a second call must not issue a second refund even though the status assignment is harmless.

### 2. Key generation and scope

- **0** — Has the server generate the key, or does not say where it comes from.
- **1** — Says the client generates it but not when, so a per-request key is still possible.
- **2** — States that the key is created when the intent is created — the user submitting the form, the publisher composing the usage record — and is reused by every attempt, including across app restarts for the mobile client.
- **3** — Also specifies what the key identifies for the usage path, where eleven callers must not collide: a composite of service, customer and a caller-side event id, rather than a bare UUID with no uniqueness story.

### 3. Durability of the record relative to the effect

- **0** — Writes the key after the side effect, or does not address ordering.
- **1** — Says "same transaction" without noticing that the card charge is not in the transaction.
- **2** — Puts the key and the local state change in one transaction, and for the external charge writes the key as in-flight before the call, resolving it after, so a crash leaves evidence.
- **3** — Also specifies what a retry sees in each of the three states — absent, in-flight, done — and chooses 409 for in-flight rather than blocking or re-running.

### 4. Window against the longest retry

- **0** — Does not compare the two, or takes the vendor's window on trust.
- **1** — Mentions the windows but does not test them against the retry paths.
- **2** — Enumerates the retry paths and their maximum ages — the app's 10-minute backoff, the queue's redelivery, the nightly worker re-running, an operator replay — and shows that the 5-minute queue window is shorter than at least two of them.
- **3** — Also chooses the response: lengthen where it is possible, and where it is not, make the consumer idempotent against its own store (a unique constraint on the usage event id) so the broker's window stops being load-bearing.

### 5. The interim, and verification

- **0** — No plan for the tickets arriving in the meantime.
- **1** — Proposes the fix only, with no interim measure.
- **2** — Gives a defensible stopgap — passing the subscription id as the provider's idempotency key immediately, since that is a one-line change with a 24-hour window — and sequences the fuller work behind it.
- **3** — Also names what would be measured to prove it worked: duplicate-charge tickets per month, duplicate rows caught by the new unique constraint, and retries served from the key store, with an expected direction for each.

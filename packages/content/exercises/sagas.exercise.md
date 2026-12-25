## Prompt

A food-delivery platform is splitting its monolith. Placing an order will
become a saga across five services:

1. **Basket** — mark the basket as ordered.
2. **Payment** — authorise the card (capture happens later, at handover).
3. **Restaurant** — send the order to the restaurant's tablet and wait for the
   restaurant to accept. Acceptance takes between 8 seconds and 4 minutes, and
   about 6 % of orders are rejected.
4. **Courier** — offer the job to couriers until one accepts; median 40
   seconds, 99th percentile 6 minutes.
5. **Notification** — tell the customer their order is on its way.

Volume is 900 orders per minute at peak. The restaurant tablet is offline for
about 1 % of orders at any moment, and the courier network is occasionally
saturated, when no courier accepts for 15 minutes.

Design the saga. Choose choreography or orchestration, order the steps, define
the compensations, and say what the customer sees throughout.

## Rubric

### 1. Step order and reversibility

- **0** — Keeps the order as listed with no analysis.
- **1** — Reorders steps without justifying it.
- **2** — Classifies each step by how reversible it is and reorders on that basis: notification last because it cannot be un-sent, authorisation before any step that costs the restaurant work, and courier assignment positioned against the restaurant acceptance it depends on.
- **3** — Also recognises that authorise-now, capture-later is already a saga-friendly design — it makes the money step cheaply reversible — and says what would change if the payment provider only offered immediate capture.

### 2. Compensations as business operations

- **0** — Names compensations as "undo step N".
- **1** — Lists a compensation per step without describing its real effect.
- **2** — Defines each compensation concretely — voiding an authorisation rather than refunding a capture, telling the restaurant to stand down, releasing the courier offer — and notes where the compensation has a visible or monetary residue.
- **3** — Also identifies the compensation that costs a third party rather than the platform (a restaurant that has started cooking) and proposes a product answer to it rather than a technical one.

### 3. Choreography against orchestration, argued from this system

- **0** — Picks one with no reasoning.
- **1** — States a preference with generic arguments.
- **2** — Chooses orchestration and justifies it from the specifics: five steps, two of them long-running with wide latency spreads, a 6 % rejection rate and routine 15-minute courier saturation, all of which generate "where is my order?" questions that need one place to answer them.
- **3** — Also says what the orchestrator's own durability requires — persisting each step's outcome before acting on the next, which is the outbox machinery from the previous lesson — and what happens to in-flight sagas when the orchestrator restarts.

### 4. Long-running steps and visible states

- **0** — Treats the saga as instantaneous.
- **1** — Notes that steps 3 and 4 are slow.
- **2** — Defines the customer-visible state for each phase with honest names, and gives a timeout per step with the action taken at expiry — distinguishing the restaurant's 4-minute tail from the courier's 15-minute saturation, which must not be treated the same way.
- **3** — Also designs the semantic lock on the basket, including its timeout, and says what happens to a basket whose saga died between steps so that the mark is never cleared.

### 5. Failed compensations and operational ownership

- **0** — Assumes compensations succeed.
- **1** — Mentions retries.
- **2** — Identifies at least one compensation that can genuinely fail — a void rejected by the provider, a restaurant that has already cooked — and defines the retry policy and the durable destination for what cannot be resolved automatically, including who owns that queue.
- **3** — Also gives the metrics that would show the saga misbehaving before customers report it — sagas in flight by age, compensations run per thousand orders, manual-queue depth — and names a threshold that would trigger action.

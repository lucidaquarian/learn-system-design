## Prompt

A logistics company wants an agent that resolves delayed-shipment complaints
end to end. Given a complaint, it should look up the shipment, check the
carrier's status API, decide on a remedy, and apply it.

The tools it is given:

- `get_shipment(id)` — read-only, fast.
- `carrier_status(tracking)` — read-only, the carrier's API, slow and
  occasionally times out at 30 seconds.
- `issue_credit(account, amount)` — irreversible. Money leaves.
- `reship(order_id)` — creates a new fulfilment order.
- `email_customer(template, vars)` — sends immediately.

Expected volume is 4,000 complaints a day. Most resolve in two or three tool
calls. A minority involve multi-leg shipments and take a dozen. Finance has
said that any credit over 200 currency units needs a human decision, and that
the total credited per day must be capped.

The prototype is a single HTTP handler with a `while` loop and a 60-second
timeout, holding everything in local variables.

Design the production version. Say what the unit of work is, what state is
stored and when, how the loop is bounded, and how the irreversible tools are
handled.

## Rubric

### 1. The unit of work

- **0** — Keeps the synchronous handler, perhaps with a longer timeout.
- **1** — Moves to a background job without describing the client contract.
- **2** — Makes the run a first-class job with its own identifier, returned immediately, with the caller polling or subscribing — and says why every complaint goes through that path, not only the long ones.
- **3** — Also specifies what a partial run returns and what the complaint handler sees while a run is in progress, so the asynchrony is visible in the product rather than hidden.

### 2. Bounds

- **0** — Relies on the model finishing.
- **1** — Adds a step limit only.
- **2** — Applies all three bounds — steps, cumulative tokens, wall clock — and connects each to a failure this system will actually have, including the slow carrier API.
- **3** — Also defines the behaviour at each bound as a partial result naming what was and was not done, and says what the operations team does with a run that hit a bound.

### 3. State and resumption

- **0** — Keeps state in memory.
- **1** — Persists the final result only.
- **2** — Persists the transcript after every step, keyed by run identifier, and explains that resuming — not retrying — is the recovery path, including across a rolling deploy.
- **3** — Also says what is stored per step (arguments, result, budget consumed) and why that record is what makes both resumption and the later audit possible.

### 4. Irreversible tools and approval

- **0** — Treats all five tools alike.
- **1** — Notes that `issue_credit` is risky without a mechanism.
- **2** — Gives every tool call an idempotency key derived from the run and step, makes the over-200 case an approval state the run waits in — persisted, owned, timed, with a defined default — and specifies the compensating action each mutating tool declares.
- **3** — Also handles the daily credit cap as a resource the agent must reserve rather than check, so two concurrent runs cannot both pass a check against the same remaining budget, and says what the run does when the cap is exhausted.

### 5. Communication

- **0** — Describes components with no reasoning.
- **1** — Structured, but does not distinguish the irreversible tools from the rest.
- **2** — Organises the design around the three structural changes — the unit of work, the durable state, the side effects — and makes clear which prototype assumptions break and why.
- **3** — Also identifies the one thing most likely to go wrong in production despite the design, and the signal that would show it first.

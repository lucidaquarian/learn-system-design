## Prompt

You run the orders platform at a logistics company. Three callers want an
interface onto the same data.

The **carrier integration team** builds against 40 external carriers; each
carrier's engineers write their own client, in a language you do not get to
choose, and some of them will not redeploy for two years. The **pricing
service** is yours, sits in the same cluster, and calls you roughly 25,000 times
a second on the hot path of a quote. The **driver app** runs on phones on rural
cellular links and needs, for one screen, a shipment, its stops, its current
carrier and the last three status events.

You may ship more than one interface, and you may put something in front of the
service. Design the interface surface. Cover, in this order: what you expose to
each caller and why; what the duplication costs you if you ship more than one;
how a field added or removed reaches each caller; and what you would measure to
know the choice was wrong.

State your assumptions about payload size, call volume and deployment control
before you design anything. If you need a number the prompt does not give you,
derive it and show the derivation.

## Rubric

### 1. Matching the style to the caller

- **0** — Picks one style for all three callers with no argument, or picks by current fashion.
- **1** — Names a style per caller but justifies it with generic properties rather than with anything in the prompt.
- **2** — Ties each choice to the specific constraint that drives it: no deployment control over carriers, call volume and shared ownership for pricing, round trips and link quality for the app.
- **3** — Also names the strongest case against each choice and says why it loses here, rather than presenting the picks as obvious.

### 2. The cost of more than one surface

- **0** — Ships three interfaces without acknowledging any duplication.
- **1** — Notes that multiple surfaces cost more to maintain, without saying what specifically duplicates.
- **2** — Identifies what is actually duplicated (validation, authorisation, serialisation, documentation, tests) and proposes a structure that keeps the business logic in one place behind the surfaces.
- **3** — Also quantifies or bounds the cost — for example, which changes require touching all three surfaces and roughly how often those happen — and says at what point consolidating would be right.

### 3. Evolution and compatibility

- **0** — Does not address what happens when a field changes.
- **1** — Says the API should be versioned, with no mechanism.
- **2** — Distinguishes additive from breaking changes, gives a concrete mechanism per surface (field numbers reserved in the schema, additive JSON fields, deprecation in the GraphQL schema), and states how long an old client is supported.
- **3** — Also handles the two-year-old carrier client explicitly: how the team learns it is still in use, and what the deprecation path is when it cannot be redeployed.

### 4. Where the round trips and the queries go

- **0** — Does not consider the cost of serving the app's screen.
- **1** — Notes that fewer round trips are better for the app, without addressing the server side.
- **2** — Shows the screen's data as one request, and addresses the server-side consequence — batching the per-item fetches, and bounding what an arbitrary query may cost.
- **3** — Also protects the pricing hot path from the app's traffic (separate deployment, limits, or a budget per caller) and says what the quote path's latency goal implies for the interface.

### 5. Knowing the choice was wrong

- **0** — No signals; the design has no way of being disconfirmed.
- **1** — Lists metrics without thresholds or a decision they would drive.
- **2** — Gives specific per-caller signals with thresholds — for example p99 for the quote path, screen load time on a slow link, carrier integration time or support volume — and names what each would cause the team to change.
- **3** — Also names the signal that would say a surface should be retired, and confirms that retiring it is possible given the compatibility commitments made earlier.

## Prompt

An eleven-year-old order management monolith serves a retailer: 90 HTTP
endpoints, 240 tables in one PostgreSQL database, 14 scheduled jobs, and four
partner integrations that call it directly. It handles 2,400 requests per
second at peak, and three endpoints — order status, catalogue lookup and cart
read — are 84% of that volume. Deploys take 40 minutes and happen twice a week.
Two of the five engineers who built it have left.

The company wants order management rebuilt as services, and has given the work
four engineers and eighteen months. Stopping for a cutover weekend is not
available: the retailer trades every day.

Design the migration. Cover where the facade sits and what it is allowed to do,
which slice goes first and why, how each slice handles the data it shares with
the monolith, the two numbers you would report monthly, and what you would put
in place so that this migration is still moving in month fourteen.

## Rubric

### 1. The facade and its limits

- **0** — No facade, or callers are expected to change their endpoints.
- **1** — Proposes a proxy or gateway in front of the monolith without saying what decides a route or how a route is rolled back.
- **2** — Places the facade so callers are unchanged, keeps the routing rule in configuration with a rollback measured in seconds, and states explicitly that the facade holds no business logic.
- **3** — Also specifies per-route observability (error rate, latency and volume for both sides, compared) as the thing that makes a rollback decision factual rather than argued, and names the cheapest viable facade for this system — a branch in the monolith's own route table — before reaching for new infrastructure.

### 2. Choosing the first slice

- **0** — Picks the highest-traffic endpoint, or does not justify the choice.
- **1** — Picks a small slice and justifies it only by size or by low risk.
- **2** — Names the riskiest unknown for this system and picks the smallest slice that tests it, explicitly rejecting the easiest read-only candidate as proving nothing.
- **3** — Also states what result would make the team stop and reconsider the approach rather than continue, and separates the question the first slice answers from the questions it does not.

### 3. Shared data per slice

- **0** — Does not address the 240-table shared database.
- **1** — Says the new services will "own their data" without a mechanism for the period when both are live.
- **2** — Chooses per slice between reading the old database directly, keeping a copy fed by change data capture or dual writes, and inverting so the monolith calls the new service — and states what each costs.
- **3** — Also uses an invariant to test the boundary (if one transaction must span both systems, the cut is wrong), gives any direct cross-database read an end date and an owner, and says what staleness is acceptable for a copied slice and who decided it.

### 4. Measurement and the stop condition

- **0** — Reports only progress against the plan, or only traffic share.
- **1** — Reports traffic share and treats it as progress.
- **2** — Reports both traffic share and capability retired — endpoints, tables, jobs — and explains why the first flatters, given that three endpoints are 84% of volume.
- **3** — Also defines done as the monolith decommissioned (code deleted, database dropped after a stated retention, hosts released, rota shortened) rather than as the new system serving most traffic, and names the partner integrations and scheduled jobs as capability that must be migrated even though they are a rounding error in the traffic number.

### 5. Keeping it moving to month eighteen

- **0** — No answer, or assumes the plan will be followed.
- **1** — Suggests regular status reporting or more staff.
- **2** — Names the stall signals (retired capability flat for two quarters, new features landing in the monolith, logic appearing in the facade) and assigns an owner and a date to the decommission.
- **3** — Also budgets the long tail as its own piece of work rather than as the end of the current one, states a rule about where new features are built during the migration, and treats a deliberate stop — a documented decision to keep the remainder, with the facade promoted to a real gateway and the old system given a maintenance owner — as a legitimate outcome, distinguishing it from a stall.

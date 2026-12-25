## Prompt

A veterinary practice management company has one Rails application and one
PostgreSQL database with 230 tables. Thirty-two engineers were a single team;
they have just been reorganised into three: Clinical (records, prescriptions,
lab results), Front Desk (appointments, reminders, client portal) and Revenue
(estimates, invoicing, insurance claims).

Four facts about the system. The `appointment` table is written by the booking
flow and by the clinical check-in flow, in the same transaction as the visit
record. An estimate must equal the invoice for the same visit, enforced today by
a database constraint across two tables. A nightly batch job written in 2014
produces reminder emails, lab result imports and insurance claim files in one
run. And a single `practice_settings` table is read on almost every request and
written by all three areas.

There is no rewrite budget and no new headcount. The ask is that each team can
ship without waiting for the other two.

Produce the plan. Cover what you build before drawing any boundary; how you
handle each of the four facts above; the interfaces the three teams will have
and what is written down about each; who ends up owning the things nobody wants;
and what is true during the months when the map is not yet real.

## Rubric

### 1. Ownership versus architecture

- **0** — Goes straight to a service split, or treats the request as a microservices project.
- **1** — Considers one alternative to splitting but does not cost it.
- **2** — Separates the request (independent delivery) from one way of satisfying it (separate deployables), and explicitly considers enforced boundaries inside the existing application as a candidate, with its costs.
- **3** — Also distinguishes coupling in the code from coupling in the schedule, shows that the second is what makes three teams slower than one, and names what would later justify paying for a real split.

### 2. Finding the seams in the data

- **0** — Draws boundaries from the code layout or the org chart.
- **1** — Proposes a review of the schema without a method or an artefact.
- **2** — Builds a table-by-table inventory from the code — writers, readers, invariants a write must hold — and uses it to classify each contested table as mis-assigned, two tables sharing a name, or genuinely shared.
- **3** — Also resolves each of the four stated facts with the right remedy and says why: moving a write path for `appointment`, splitting or re-owning the estimate-to-invoice invariant rather than spanning it, decomposing the 2014 batch job along the same boundaries as the rest, and giving `practice_settings` a single owner with a read interface.

### 3. The interfaces between the three

- **0** — Leaves teams to call into each other's data directly.
- **1** — Names the interfaces but records nothing about them.
- **2** — Gives each interface one providing team, a stability promise with notice periods, and a route by which a consumer gets a change it needs.
- **3** — Also puts the consumer's expectations into tests that run in the provider's pipeline, so a promise fails a build rather than producing an apology; and enforces the boundary mechanically (module checks, schema permissions) rather than by review convention.

### 4. The parts nobody wants

- **0** — Declares the shared components collectively owned, or does not mention them.
- **1** — Assigns them to a team without capacity or a statement of what ownership means.
- **2** — Gives each a single owning team with explicit capacity, a published expectation of what that team will and will not do, and a contribution route for the other two.
- **3** — Also argues against a platform team at this size with a reason rather than a preference, applies the test of naming who would be woken, and says what happens to a component whose owner cannot be found — rather than letting it stay on the list indefinitely.

### 5. The months in between

- **0** — Publishes the final map and treats it as current.
- **1** — Acknowledges a transition period without making it concrete.
- **2** — Records an interim owner and a settle-by date for every component with no permanent owner, reviewed on a fixed cadence, with the list only allowed to shrink.
- **3** — Also separates what an interim owner is responsible for (keeping it running) from what they are not (its future), gives a tie-break rule for disputed ownership that favours whoever gets woken by the failure, and makes an alert that would page nobody block the release that introduced it.

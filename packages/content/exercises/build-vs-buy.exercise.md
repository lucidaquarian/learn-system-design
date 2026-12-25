## Prompt

You are the staff engineer on a business-to-business scheduling product.
8,000 customer organisations, 2.4 million end users, 40 engineers across six
teams.

Notifications have become a problem. Today a single in-house service sends
email and SMS: 14 million emails and 900,000 messages a month, built four years
ago by someone who has left. It has no templating beyond string interpolation,
no delivery reporting, no suppression list, and three of the last eight
incidents started in it. Deliverability has been degrading and nobody on the
team knows why.

Two proposals are on the table.

- **Rebuild it properly.** Estimated at five engineer-months. The estimate
  covers templating, a suppression list, retries, delivery webhooks and a
  dashboard.
- **Buy a delivery platform.** Quoted at $9,500 a month at current volume, with
  the price stepping up at 20 million emails a month. Integration estimated at
  one engineer-month.

Complicating facts: two enterprise customers have contractual commitments about
where their data is processed. The product roadmap has "scheduled sends in the
recipient's time zone" and "in-product notification preferences" in the next
two quarters. Growth has been about 60 percent a year.

Make the recommendation. State your assumptions, derive any number your
argument depends on that is not given, and write the decision down in a form
somebody can re-evaluate in eighteen months.

## Rubric

### 1. Comparing like with like

- **0** — Compares five engineer-months against $9,500 a month and stops there.
- **1** — Notes that the build estimate is incomplete without quantifying what is missing.
- **2** — Builds a three-year total for each option: for the build, the estimate plus operating, on-call, compliance, upgrades and the knowledge cost; for the buy, the subscription at projected volume plus integration, the seam's maintenance and the work the vendor does not do — with both expressed over the same horizon.
- **3** — Also applies the 60 percent growth to the volume-dependent terms on both sides, so the comparison holds at the point the pricing step is crossed rather than only today.

### 2. Which parts are differentiating

- **0** — Treats notifications as a single build-or-buy decision.
- **1** — Asserts that notifications are commodity without examining the roadmap items.
- **2** — Separates the undifferentiated transport — delivery, suppression, bounce handling, deliverability reputation — from the parts that are product decisions, specifically time-zone-aware scheduling and user notification preferences, and buys the first while keeping the second.
- **3** — Also states what would move a part across that boundary later, and acknowledges that the team's belief about its own four-year-old service is not evidence of differentiation.

### 3. Exit cost, priced before signing

- **0** — Does not consider leaving.
- **1** — Mentions lock-in as a risk without naming what creates it.
- **2** — Names the specific sources here — suppression-list and delivery-history data held by the vendor, the number of call sites, whether the vendor's template and event model enters the domain model, and operational dependence on their dashboards — and says what is established before signing, including how a full data export works and how long it takes.
- **3** — Also prices a hypothetical migration in engineer-months and says which of the four sources dominates it, and why.

### 4. The seam, and its limits

- **0** — Calls the vendor SDK directly from wherever notifications are sent.
- **1** — Proposes an abstraction layer without saying what belongs on each side of it.
- **2** — Defines a thin interface in the product's own language, with the domain concepts — recipient, preference, scheduled send — on your side and the vendor's types, error codes and identifiers kept behind it, and says explicitly what the seam does not protect against.
- **3** — Also says where a seam is not worth building, and resists putting the new roadmap logic inside the adapter, where it would become a second system to migrate.

### 5. A decision somebody can re-open

- **0** — Records the choice and the date.
- **1** — Records the choice with a narrative justification but no conditions.
- **2** — Records the conditions the answer depends on, with at least three observable tripwires — a spend threshold, the 20-million-email pricing step, a roadmap need the vendor declines — each attached to a process that already happens, plus a direct answer on the two customers' data-processing commitments.
- **3** — Also states what would have to be true to change the recommendation, names who owns each tripwire, and gives the strongest argument against the chosen option in its own words rather than a weakened version.

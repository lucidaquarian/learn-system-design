## Prompt

You have been asked to decide the future of an internal platform team at a
company with 220 engineers across 19 product teams.

The platform team has 9 engineers and owns a deploy pipeline, a service
template, a managed Postgres provisioning flow, a logging stack, and an
internal queue. The state of play after two years:

- 11 of 19 teams deploy through the pipeline. The other 8 run their own, and
  four of those eight have said in writing that the platform pipeline cannot do
  something they need — three of them name the same thing, deploying to an
  isolated environment for a regulated customer.
- Of the 14 services created in the last year, 6 used the service template.
- Measured by walking it, getting a new service from nothing to serving a real
  request takes a little under three days. Three of the steps require opening a
  ticket and waiting for a platform engineer.
- The team closed 412 support requests last quarter. Nobody has looked at what
  they were about.
- The internal queue has three users. Two of those teams have said they would
  rather use the managed service the cloud provider offers.
- A compliance deadline in seven months requires every service that touches
  customer records to produce audit logs in a specified format. The platform
  logging stack produces that format today; the eight teams off the pipeline do
  not.
- The CTO has proposed requiring all 19 teams onto the pipeline by the end of
  next quarter, and has offered either two more engineers for the platform team
  or a six-month deadline extension on something else — not both.

Write a proposal. State your assumptions before you design. Decide what the
platform should own and what it should stop owning, how you would reach the
compliance deadline, whether and how you would use the mandate, what you would
measure from now on, and the sequence, with what each step is expected to move.

## Rubric

### 1. Requirements and assumptions

- **0** — No assumptions stated; proposes changes without reference to the figures in the brief.
- **1** — Names a few assumptions but leaves the decisive ones implicit, such as what the compliance requirement actually constrains or what the isolated-environment need involves.
- **2** — States the load-bearing assumptions and quantifies them: what the three-day onboarding is made of, what share of the 412 requests would need sampling to be useful, and what the audit-log requirement obliges each service to produce as opposed to which tool it must use.
- **3** — Also identifies which assumptions would change the proposal if wrong and names the cheapest way to settle each — for example sampling fifty support requests before committing any of the nine engineers' time.

### 2. Reading adoption honestly

- **0** — Treats 11 of 19 as either a success or a failure without interpretation, or reports tickets closed as evidence of anything.
- **1** — Notices the adoption numbers but does not distinguish new services from migrated ones, and does not connect the four written objections to the adoption figure.
- **2** — Treats 6 of 14 new services as the sharper signal, because no migration cost clouds that choice; recognises that three teams naming the same gap is a missing feature rather than three exceptions; and says plainly that the 412 figure carries no information until the repetitions are counted.
- **3** — Also notes that adoption only measures quality while declining is possible, so any mandate changes what the number can subsequently tell you, and proposes how to keep a quality signal if a mandate is used anyway.

### 3. The compliance deadline and the shape of the mandate

- **0** — Mandates the pipeline with no plan for the teams that cannot use it, or ignores the deadline.
- **1** — Recognises the deadline must be met but writes the requirement as a tool mandate, so the regulated-environment teams become an exception queue.
- **2** — Separates the obligation from the implementation: mandates the audit-logging outcome, makes the platform path the easiest way to satisfy it, and builds the isolated-environment capability the three teams named so the easiest path is also available to them. Shows the timing works against seven months.
- **3** — Also states what happens if the capability is not ready in time, names a fallback that still satisfies the requirement, and says explicitly which parts of the CTO's proposal are being accepted, which declined, and why.

### 4. What to own, what to drop, and what to measure

- **0** — Keeps everything, or cuts something with no reasoning about its customers or its on-call cost.
- **1** — Proposes dropping the queue but does not account for its three existing users, or proposes new metrics without saying what decision each would inform.
- **2** — Retires the internal queue in favour of the managed service with a migration path for the one team that wanted it, on the grounds that each capability is an on-call surface the platform must staff; replaces tickets closed with adoption among new services, time to first success, and repeated-question counts; and attacks the three ticket-and-wait steps as the highest-return work available.
- **3** — Also chooses between the two engineers and the deadline extension with a stated reason, and uses the escape hatch as a design principle rather than a concession — naming which parts of the road a regulated team keeps when it replaces the environment.

### 5. Communication

- **0** — Unstructured; a reader cannot tell what is being proposed or in what order.
- **1** — Follows a structure but buries the decision, or argues from platform-team principles rather than from the numbers in the brief.
- **2** — Leads with the decision and the sequence, prices each step in engineer-time against the nine available, and is explicit about what is deliberately left alone.
- **3** — Also states the strongest argument against the proposal — for instance that declining the mandate risks the compliance deadline, and that the cost of missing it may exceed the cost of a captive platform — and says what would make that trade worth taking.

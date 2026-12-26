## Prompt

A business-banking company has grown from 45 engineers to 160 in eighteen
months and will reach roughly 260 next year. The product is a payments and
accounts platform for small businesses, with a published availability objective
of 99.95% on the payment-submission path.

The current structure is seven teams. Four are organised by layer: web clients,
mobile clients, core services, and data. Two are organised by product area:
onboarding and lending. One is a two-person "developer experience" team formed
last quarter.

Four observations from the last two quarters.

- The median change touching a user-visible feature involved three teams and
  took 24 days from first commit to production. Changes confined to one team
  took 3 days.
- Thirty-one of the forty-one deployable services were created in the last
  year. Nine have no owner recorded. Six of those nine came from a lending
  pilot whose team was disbanded.
- Core services and data share one schema, deploy on a coordinated weekly
  train, and have twice had to roll back together.
- Two senior engineers hold most of the knowledge of the payment-submission
  path, which crosses five services across three teams. Neither is on a
  rotation; both are called directly.

Leadership plans to hire 100 engineers over the next year and has asked you for
a structure that will absorb them.

Write a proposal. State your assumptions before you design. Choose how to
reorganise the teams and justify the axis, say what must happen to the shared
schema and the unowned services, decide what to centralise and what to leave to
teams, and sequence the changes with what each is expected to move.

## Rubric

### 1. Requirements and assumptions

- **0** — No assumptions stated; proposes a structure without reference to the 24-day figure, the service count or the growth target.
- **1** — Notes some facts but leaves the decisive assumptions implicit, such as whether the 24-day median is caused by the layer split or by something else entirely.
- **2** — States the load-bearing assumptions and quantifies them: what share of changes are expected to be single-team after a reorganisation, what the current 24-day median is actually composed of, and what team size and count the 260-engineer target implies.
- **3** — Also names what would falsify the diagnosis — for instance that if the 24 days are mostly review latency or a release train rather than cross-team negotiation, a reorganisation moves nothing — and gives the cheapest measurement that would settle it before committing.

### 2. Choosing an axis and justifying it

- **0** — Reorganises without an axis, or keeps the layer split while adding process to coordinate it.
- **1** — Proposes stream-aligned teams without engaging with what makes the current split expensive, or lists team types without applying them.
- **2** — Argues the axis from the data: the layer boundary sits exactly where every user-visible change crosses, so it converts in-team conversation into inter-team negotiation. Proposes stream-aligned teams around flows a customer would recognise, and classifies the exceptions honestly — which parts, if any, genuinely justify a complicated-subsystem team rather than being claimed as one.
- **3** — Also addresses the two-person developer-experience team explicitly as a choice between enabling and platform, states which it should be and what that obliges, and recognises that a platform investment is premature unless its conditions hold.

### 3. Making the split real

- **0** — Leaves the shared schema and the unowned services untouched, or assumes the reorganisation resolves them.
- **1** — Acknowledges them without a sequence, so the new teams inherit a boundary that exists only on the org chart.
- **2** — Treats a split as real only when code, data and pager move together: proposes a path for separating the shared schema with the cost named, assigns or retires each of the nine unowned services, and gets the payment-submission path an owner and an objective of its own rather than five services each meeting theirs.
- **3** — Also recognises the two senior engineers as a structural risk rather than a staffing one, specifies what has to exist before they can stop being called directly, and sets the order so that no team is given ownership of something it cannot yet operate.

### 4. Standards, autonomy, and sequencing

- **0** — Mandates a long list of standards, or leaves everything to teams and relies on good intentions.
- **1** — Separates centralised from autonomous decisions but by importance rather than by the cost of divergence, so the list is long and partly unenforceable.
- **2** — Applies the cost-of-divergence test and keeps the centralised list short: identity, correlation id propagation, logging conventions, service naming, incident process. Says how each arrives — as a default on a paved road rather than a document — and names the owner who can be argued with. Sequences the whole proposal so that each step is expected to move a stated number.
- **3** — Also anticipates what the next step change takes away, so the proposal prepares for roughly 260 rather than fixing the symptoms of 160, and says which parts of the current arrangement it is deliberately leaving alone and why.

### 5. Communication

- **0** — Unstructured; a reader cannot tell what the new structure is or who owns what.
- **1** — Readable but buries the recommendation, or presents an end state with no path from the current one.
- **2** — Leads with the structure and the reason, shows the sequence with what each step costs and what it is expected to move, and is explicit about what is deliberately unchanged.
- **3** — Also states the strongest argument against the proposal — a reorganisation of this size costs a quarter of throughput and is a bet that coordination is the binding constraint — and says what evidence in the first eight weeks would show the bet was wrong.

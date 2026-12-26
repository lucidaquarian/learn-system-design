## Prompt

A media company runs a subscription video service: around 300,000 concurrent
streams at peak, 75 engineers in six teams, and a published objective of 99.95%
on the playback-start path.

On-call today is a single central rotation of five infrastructure engineers
covering nights and weekends for all 23 services. In the last quarter that
rotation received 212 pages. A sample of 50 found that 23 required no action
(the condition cleared on its own), 14 were resolved from a runbook, and 13
were escalated to a product team, of which 9 went to an individual by name
because no team rotation exists.

Four further facts.

- Playback start crosses five services owned by three teams. There is no
  objective on the path; each service has its own, and all five met theirs
  last quarter while the path missed its 99.95% twice.
- One of the five infrastructure engineers is leaving in six weeks. Nobody has
  said what happens to the rotation.
- Three services have no owner listed anywhere: a thumbnail generator, a
  quarterly rights-reporting job, and a feature-flag library every service
  imports.
- Two of the six product teams have four engineers; the other four have between
  nine and eighteen.

The VP will fund either four new engineers or a quarter of reliability work
across all teams, not both, and has asked you which to take.

Write a proposal. State your assumptions before you design. Choose an ownership
model and say what the organisation can actually staff, specify how the
playback-start path gets an owner and an objective, decide what happens to the
three unowned services, and set out the sequence with what each step is
expected to move.

## Rubric

### 1. Requirements and assumptions

- **0** — No assumptions stated; proposes an ownership model without reference to the page sample or team sizes.
- **1** — Names a few assumptions but leaves the decisive ones implicit, such as whether a four-engineer team can hold a rotation at all, or what fraction of the 212 pages are out of hours.
- **2** — States the load-bearing assumptions and quantifies them: extrapolates the 50-page sample to the quarter with its limits acknowledged, states what share of pages per person per quarter is being treated as sustainable, and says what the two small teams can realistically staff.
- **3** — Also identifies which assumptions would change the proposal if wrong, and names the cheapest measurement that would settle each — for example classifying a further sample by whether the error budget moved, before deciding how many pages are genuinely eliminable.

### 2. Choosing a model the organisation can staff

- **0** — Picks you-build-it-you-run-it or a central function with no account of team sizes, or restates the three models without choosing.
- **1** — Chooses a model and acknowledges the small teams as a difficulty without resolving it, so two teams are left with a rotation they cannot fill.
- **2** — Chooses deliberately and prices it: recognises that a rotation floor binds hardest on the four-engineer teams, proposes a workable between — teams holding their own business hours with a triage rotation at night, or a merged rotation across the two small teams — and specifies that triage means restoring with documented actions and escalating everything else.
- **3** — Also addresses the departing engineer as a structural fact rather than a staffing gap, states what the rotation looks like at four people and what it would take to not be at four, and names what it is deliberately not changing this year.

### 3. Pages, budgets, and what the rotation receives

- **0** — Treats 212 pages as a staffing problem only, or adds people without touching the alerts.
- **1** — Notes the 23 no-action pages but proposes no mechanism to remove them or stop them returning.
- **2** — Attacks the composition of the page load first: ties alerting to error-budget burn so that an alert means something a user experienced, commits to deleting or fixing every self-resolving page, and shows the arithmetic for what the rotation looks like after that reduction. Uses this to answer the VP's question with a reason rather than a preference.
- **3** — Also recognises that the 9 escalations to named individuals are a defect in the escalation policy rather than in the people, specifies the record that makes a nameless escalation possible, and sets the escalation timeout explicitly rather than inheriting whatever is configured.

### 4. The path, and the three unowned services

- **0** — Leaves the playback path without an owner, or leaves any of the three services unassigned.
- **1** — Assigns owners but does not explain why that team, or gives the path an owner without an objective, so the same all-services-met-their-target outcome recurs.
- **2** — Gives the path a single owning team — normally the entry point — plus an objective of its own, and says what that team needs to be able to localise a fault across five services. Treats the three unowned services differently and with reasons: the feature-flag library to its largest consumer with capacity reserved, the quarterly job tested against what breaks if it stops, and the thumbnail generator assigned with the handover artefacts listed.
- **3** — Also specifies what must exist before each handover can happen, accepts that a first owner may be wrong and sets a review point, and makes a defensible case for retiring at least one of the three rather than assigning it.

### 5. Communication

- **0** — Unstructured; a reader cannot tell what is being proposed or who ends up owning what.
- **1** — Follows a structure but buries the recommendation, or answers the VP's question without connecting it to the page data.
- **2** — Leads with the answer to the funding question and the sequence behind it, prices each step in pages removed, nights disturbed or engineer-quarters, and is explicit about what is left alone.
- **3** — Also states the strongest argument against the proposal — for instance that reducing pages before hiring assumes the self-resolving alerts are genuinely removable, and that being wrong leaves a four-person rotation carrying the same load — and says what evidence in the first six weeks would show it.

## Prompt

A logistics company runs a shipment platform: about 4,000 shipment events a
second at peak, 180 engineers, and a published objective of 99.9% on the
tracking read path and 99.95% on the label-creation path.

There are eleven services and four teams.

- **Intake** (8 engineers) owns `booking-api` and `rate-quote`.
- **Movement** (11 engineers) owns `shipment-events`, `tracking-read`,
  `carrier-adapter` and `exception-handling`.
- **Documents** (6 engineers) owns `label-render` and `customs-docs`.
- **Data** (5 engineers) owns `events-warehouse`.

That leaves two services. `address-normaliser` is called by seven of the other
nine services and is changed by Intake, Movement and Documents; no team is
listed as its owner, its alerts go to a company-wide channel, and it has the
highest change rate in the estate. `legacy-tracking-v1` is a read API with
three remaining external customers on a contract that runs for fourteen more
months; it was written by a team that no longer exists, its alerts route to
Movement, and Movement's runbook for it says "escalate to whoever is around".

Two further facts. Movement's on-call engineers say they cannot describe what
`exception-handling` does in any detail, and its last three incidents were
diagnosed by one person who is on sabbatical. And `label-render` and
`customs-docs` are always released together, share a template store that both
write in one transaction, and no caller uses one without the other.

Headcount is flat for the next year. You may move services between the existing
teams and you may change how teams communicate, but you cannot create or delete
a team.

Write a proposal. State your assumptions before you design. Decide ownership
for every service, say what you would split or merge and on what evidence, set
the strictness of the interfaces you consider most at risk, and give the
sequence you would do it in with what each step is expected to move.

## Rubric

### 1. Requirements and assumptions

- **0** — No assumptions stated; treats the brief as complete, or redistributes services without reference to any constraint in it.
- **1** — Names a few assumptions but leaves out the ones the proposal rests on, such as what `address-normaliser` actually does or whether the external contract on `legacy-tracking-v1` can be renegotiated.
- **2** — States the load-bearing assumptions and quantifies where it can: the per-service overhead assumed when counting load, what the two availability objectives imply for a call into `address-normaliser`, and what the fourteen-month contract fixes.
- **3** — Also says which assumptions would change the answer if wrong, and names the cheapest way to settle each — for example, reading the change log to see whether `address-normaliser` has one responsibility or three, before deciding whether it can have one owner.

### 2. Sizing ownership against cognitive load

- **0** — Distributes services by headcount alone, or leaves one team visibly overloaded with no acknowledgement.
- **1** — Notices Movement is carrying the most services but moves work without saying what the receiving team gives up or gains capacity from.
- **2** — Treats per-service overhead as roughly fixed, so the count matters more than size; identifies that Movement at four services plus `legacy-tracking-v1` is where the brief's symptom appears — an on-call engineer who cannot describe a service — and rebalances in a way that is defensible without new headcount.
- **3** — Also states honestly that no research fixes a services-per-team number, uses the observable symptom rather than a target figure, and names what it would watch to tell whether the rebalance worked.

### 3. The two ownership pathologies

- **0** — Leaves `address-normaliser` shared or unowned, or assigns `legacy-tracking-v1` to nobody.
- **1** — Assigns owners but does not address why the current arrangement failed, so the same alert-handling behaviour is likely to continue.
- **2** — Recognises `address-normaliser` as collectively owned and `legacy-tracking-v1` as an orphan, treats both as the same failure, gives each a single named owning team with the pager, and converts the other teams into callers with a contract. Addresses the alerts-to-a-channel and escalate-to-whoever behaviours directly.
- **3** — Also handles the hardest part: that `address-normaliser` has the highest change rate in the estate and seven callers, so a single owner becomes a bottleneck unless something else changes — and proposes that something, such as a reviewed contribution model with the owner holding the final say, with its risks stated.

### 4. Splitting, merging, and interface strictness

- **0** — Proposes no structural change, or proposes splitting or merging with no evidence from the brief.
- **1** — Merges `label-render` and `customs-docs` or splits `exception-handling` but argues from size or tidiness rather than from release coupling, shared transactions or reasons to change.
- **2** — Merges `label-render` and `customs-docs` on the stated evidence — always released together, shared rows in one transaction, no independent callers — and treats the bus-factor problem on `exception-handling` as a knowledge and ownership issue rather than a reason to split. Sets strictness by distance: `legacy-tracking-v1`'s external contract gets the strictest treatment, interfaces inside one team the lightest.
- **3** — Also prices the changes in numbers available from existing tooling (coordinated releases, deploys blocked on another team, incidents whose diagnosis crossed a boundary), and names a structural change considered and rejected, with the reason.

### 5. Communication

- **0** — Unstructured; a reader cannot tell what ownership is being proposed for which service.
- **1** — Follows a structure but buries the decisions, or argues from principle rather than from the evidence in the brief.
- **2** — Leads with the ownership table and the sequence, prices each step in the organisation's own units, and is explicit about what is deliberately left alone and why.
- **3** — Also states the strongest argument against the proposal — for instance that one owner for a service with seven callers trades a diffusion problem for a queueing one — and says what evidence over the next two quarters would show which problem is worse.

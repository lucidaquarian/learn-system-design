## Prompt

You have joined a 140-engineer payments company as a staff engineer. Card
payments run at about 900 authorisations a second at peak, against a published
availability objective of 99.95% on the authorisation path.

The system has four parts and the organisation has three teams.

- **Gateway** (12 engineers, London) owns the public API, the merchant
  dashboard, and the authorisation orchestrator.
- **Ledger** (9 engineers, London) owns double-entry bookkeeping, settlement
  files and reconciliation.
- **Risk** (7 engineers, Singapore) owns the fraud scoring service, which the
  orchestrator calls synchronously on every authorisation with a 250 ms budget.
- **Payouts** is a set of four scheduled jobs and one service. Nobody owns it.
  It was written by two engineers who have left; Gateway holds the repository
  because the code happens to sit there.

Three facts about how the organisation communicates. Gateway and Ledger share a
weekly design review. Gateway and Risk have a monthly video call that is usually
cancelled; the eight-hour time difference means neither team has met the other.
Payouts has no forum at all, and its alerts route to the Gateway rotation, where
they are routinely acknowledged and closed without investigation.

In the last two quarters: five incidents on the authorisation path, three of
which were the orchestrator's handling of fraud-scoring timeouts (the
orchestrator retries three times on any error, including a 400); two merchant
escalations about payouts arriving late, each taking more than a week to
diagnose because nobody could say what the jobs were supposed to do. The
availability objective has been missed in both quarters.

You cannot reorganise. The VP of Engineering has told you a reorganisation is
off the table for at least a year, but will fund up to three engineer-quarters
of work and will adjudicate one ownership dispute.

Write a proposal. State your assumptions about anything not given above before
you design. Identify which of these problems Conway's law predicts and which it
does not, say what you would change in the system, what you would change in how
the teams communicate, and what you would deliberately leave alone — and give
the order you would do it in, with what each step is expected to move.

## Rubric

### 1. Requirements and assumptions

- **0** — No assumptions stated; treats the scenario as fully specified, or restates the brief without committing to any number.
- **1** — Names a few assumptions but leaves the load-bearing ones implicit, such as what the fraud-scoring latency distribution looks like or whether a score is required for every authorisation.
- **2** — States the assumptions the design depends on and quantifies them: the share of the error budget each incident class consumed, the latency distribution assumed for fraud scoring, and what the authorisation path is allowed to do when a score is unavailable.
- **3** — Also states which assumptions would change the proposal if wrong, and names the cheapest measurement that would settle each one before committing the three engineer-quarters.

### 2. Diagnosis: separating the organisational causes from the technical ones

- **0** — Attributes everything to bad code or to bad management, with no distinction drawn between the two failure classes in the brief.
- **1** — Notices that Gateway and Risk do not communicate, but treats the retry defect and the unowned Payouts jobs as the same kind of problem with the same kind of fix.
- **2** — Separates them correctly: the retry-on-400 and the guessed timeout are predicted consequences of an interface across a communication gap, while the Payouts failure is an ownership vacuum, and each needs a different remedy. Notes that fixing the retry logic alone leaves the gap that produced it.
- **3** — Also reads the architecture backwards for evidence not spelled out in the brief — for example, what the orchestrator living inside Gateway implies about where authorisation decisions actually get made — and says which of its claims are inference rather than fact.

### 3. The cross-team interface

- **0** — Proposes only a code change to the retry logic, or proposes moving Risk under Gateway, which the constraint forbids.
- **1** — Fixes the retry and timeout behaviour but specifies no error contract, no shared objective, and nothing that stops the same defect returning after the next change.
- **2** — Produces an artefact that substitutes for the missing relationship: a written contract saying which fraud-scoring failures are retryable, a timeout derived from a stated latency distribution rather than a round number, one availability objective owned for the whole authorisation path, and a defined behaviour when no score is available. Justifies that behaviour against the 250 ms budget and the risk of approving unscored traffic.
- **3** — Also specifies how the contract is enforced rather than merely published — contract tests in both pipelines, or a shared dashboard and one joint rotation for a bounded period — and names the smallest communication path that would close the gap, with its cost against the three engineer-quarters.

### 4. Ownership of Payouts, and failure handling

- **0** — Leaves Payouts unowned, or assigns it to a team with no statement of what transfers with it.
- **1** — Assigns an owner but says nothing about what must exist before the handover, so the new owner inherits alerts they cannot act on.
- **2** — Uses the one ownership adjudication deliberately and says why that team rather than another, lists what has to transfer with it — what each job is for, runbook, dashboards, alert routing, the retention and deadline each job assumes — and fixes the specific failure in the brief, that alerts are acknowledged and closed without investigation.
- **3** — Also accepts that the first owner may be the wrong owner, sets a review point, and states what would have to be true to move it again; handles the case where the chosen team refuses, and prices the alternative of deliberately freezing or retiring the jobs instead.

### 5. Communication

- **0** — Unstructured; a reader cannot tell what is being proposed or in what order.
- **1** — Follows a structure but buries the decision, or argues from principle — "align teams with architecture" — rather than from the incidents and the budget in the brief.
- **2** — Leads with the decision and the sequence, prices each step in the organisation's own units (incidents, error budget, engineer-quarters, dates), and is explicit about what is deliberately left alone.
- **3** — Also states the strongest argument against the proposal — for instance that a contract and a shared rotation are a workaround for a boundary that is genuinely in the wrong place, and that in a year the reorganisation may still be the right answer — and says what evidence would settle it.

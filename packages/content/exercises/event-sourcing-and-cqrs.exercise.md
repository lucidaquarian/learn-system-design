## Prompt

A mid-size insurer runs claims on a Rails application with 140 tables. The
business has three complaints:

1. Regulators ask "who changed this claim's reserve amount, when, and on what
   basis" and the answer takes an analyst two days of log archaeology.
2. The adjuster UI is slow: the claim detail page runs 31 queries.
3. Finance wants a monthly report that reconstructs each claim's state as it
   stood on the last day of the month. Today this is approximated and the
   approximation has been wrong twice.

An architect has proposed event sourcing and CQRS for the whole application, a
nine-month project. You have been asked for a second opinion.

Produce a recommendation. Say which of the three complaints each option
actually fixes, what you would event-source and what you would not, where the
read models go, how the write and read sides stay honest with each other, and
what the first three months would deliver. Argue the case against your own
recommendation too.

State your assumptions before you design. If you need a number the prompt does
not give you, derive it and show the derivation.

## Rubric

### 1. Matching mechanism to complaint

- **0** — Accepts or rejects the proposal wholesale without analysing the three complaints.
- **1** — Discusses the complaints but attributes all three to the same cause.
- **2** — Separates them: complaints 1 and 3 are history questions that event sourcing genuinely answers, while complaint 2 is a read-shape problem that a read model fixes with no events at all.
- **3** — Also notes that complaint 1 alone could be met by a changelog table at a fraction of the cost, and that it is complaint 3 — reconstructing arbitrary past states — that actually justifies an event store, because it is the one a changelog cannot satisfy.

### 2. Scoping what is event-sourced

- **0** — All 140 tables, or none.
- **1** — Proposes a subset without a principle for choosing it.
- **2** — Event-sources the aggregates whose history is asked about — the claim and its reserve — and leaves reference data, user accounts and configuration as ordinary rows, stating the principle: history is the product for some entities and overhead for the rest.
- **3** — Also addresses the boundary between the two worlds: how an event-sourced claim references a non-event-sourced policy, and what happens to a projection when the referenced row changes underneath it.

### 3. Read models and consistency

- **0** — No read model, or one that holds data the events do not.
- **1** — Proposes read models without saying how they are maintained or rebuilt.
- **2** — Specifies projections that are strictly derived and routinely rebuilt, replaces the 31-query page with one read model, and makes the projection consumer safe against redelivery by tracking its applied position.
- **3** — Also handles the user-visible lag: read-your-own-writes for the adjuster who just saved, per-projection lag metrics with an alarm, and an explicit statement of what a stalled projection would look like in the UI.

### 4. The obligations taken on

- **0** — Treats the design as finished at the architecture diagram.
- **1** — Mentions schema evolution or snapshots in passing.
- **2** — Names the permanent costs concretely: event versioning by upcaster with additive-only changes, snapshots for long-lived claims and when they are taken, and the replay runbook as an operational artefact somebody must own.
- **3** — Also confronts the ones specific to this domain: a claim open for eleven years, a regulator asking for data the system must not delete, and the tension between that and a deletion request under data-protection law — with a defensible approach such as crypto-shredding or keeping personal data outside the event payload.

### 5. Sequencing, and the argument against

- **0** — Proposes the nine-month project, or rejects it, with no staging.
- **1** — Stages the work but with no deliverable before the end.
- **2** — Delivers value early and in order: the read model for the slow page first because it needs no events, then the claim event stream, then the historical report — with each step independently useful if the next is cancelled.
- **3** — Also argues the opposing case honestly: that a changelog table plus two materialised views might satisfy the regulator and the adjusters at a tenth of the cost, names the specific evidence that would decide between the two, and says what would make the recommendation wrong.

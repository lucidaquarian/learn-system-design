## Prompt

Design a question-answering service over a hospital network's clinical policy
documents, for use by nursing staff on shift.

What you are given:

- 90,000 policy documents, averaging 2,000 words. Roughly 40 are revised each
  week, and a revision supersedes the previous version completely.
- 11,000 staff across 14 sites. Expected usage is low and spiky — a few
  hundred questions an hour across the network, concentrated at shift changes.
- Questions are asked on a ward, often one-handed, often urgently. "A useful
  answer within a few seconds."
- A wrong answer about a dosage protocol is a patient-safety event.
- Clinical governance requires that any answer shown to staff can be traced to
  the exact approved document and revision it came from, and that superseded
  revisions are never cited.

Produce the design. Derive the numbers that matter, give the architecture, say
what you measure, and say what the system does when it cannot answer.

## Rubric

### 1. Requirements and the estimation

- **0** — Goes straight to components with no figures.
- **1** — Gives the corpus size without working through to an index size.
- **2** — Derives chunk count, vector memory and index memory from the stated corpus, works out the query load and observes that it is small, and concludes correctly about what the system is bound by.
- **3** — Also derives the cost and duration of a full re-index, and notes that a weekly revision rate of 40 documents means ingestion is trivially sized while re-indexing is the operation that actually needs planning.

### 2. Architecture

- **0** — One service doing everything.
- **1** — Separates ingestion from serving without saying why.
- **2** — Separates them with a justification from their opposite operational properties, specifies what is in the serving path within the latency budget, and handles superseded revisions explicitly — a revised document's old chunks must leave the index, not merely rank lower.
- **3** — Also addresses availability for ward use: what staff see when the service is degraded or unreachable, given that the alternative is the paper binder, and whether a read-only cached subset is worth having.

### 3. Measurement

- **0** — Proposes user satisfaction.
- **1** — Proposes an eval set without saying what is graded.
- **2** — Defines retrieval recall on a labelled set built from real questions as the first metric, plus answer-level evals using deterministic graders where the criterion is a specific protocol value, and says who labels them.
- **3** — Also states that clinicians, not engineers, must own the criteria for the clinical evals, and proposes the mechanism by which the set grows from incidents.

### 4. Safety behaviour

- **0** — Relies on the model being careful.
- **1** — Adds a disclaimer.
- **2** — Requires a citation to a specific document and revision for every claim, makes "nothing above the threshold" a first-class refusal path with a useful next step, and treats the abstention rate as a watched metric.
- **3** — Also argues from the stated tolerance for error that this system should abstain more readily than a general assistant would, accepts the cost of that in usefulness, and names what would make the trade acceptable to clinical governance.

### 5. Communication

- **0** — Unstructured.
- **1** — Covers the parts but does not prioritise.
- **2** — Leads with the patient-safety constraint and shows how it propagates into citation, refusal and revision handling, then supports the rest with arithmetic.
- **3** — Also states the build order and what would be deliberately deferred, and names the single assumption that, if wrong, would most change the design.

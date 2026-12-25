## Prompt

A bank's internal assistant answers staff questions from 180,000 policy and
procedure documents. It has run for five months. Satisfaction is falling and
nobody can say why.

What is known. Retrieval is vector-only, top 8, no re-ranking, 600-token chunks.
The prompt is the system instruction plus all 8 passages plus the question, with
no reserved headroom. Ingestion runs nightly at 02:00 and takes four hours.
Compliance publishes policy changes during the working day, and those changes
are the subject of roughly a fifth of all questions.

Three complaints recur. Staff searching by form number — `AML-114`, `KYC-7b` —
get general pages. Long answers are sometimes cut off mid-sentence. And after a
policy change, the assistant quotes the superseded version until the next day,
occasionally citing it as current.

The team's proposal is to move to a model with a larger context window and
retrieve 30 passages instead of 8.

Evaluate that proposal and give the design you would run. State your assumptions
and derive any number your argument depends on that the prompt does not supply.

## Rubric

### 1. Locating each fault

- **0** — Treats the three complaints as one quality problem.
- **1** — Addresses some complaints but does not say which stage each belongs to.
- **2** — Maps each complaint to a stage: form numbers to retrieval, because a rare identifier has no useful vector; cut-off answers to the context budget, because no headroom is reserved for the reply; stale policy to indexing lag, because the pipeline is nightly.
- **3** — Also states the evidence that would confirm each diagnosis before any change, including per-question logging of retrieved, surviving and prompted chunk IDs.

### 2. Judging the proposal

- **0** — Accepts or rejects the larger-context proposal without analysis.
- **1** — Notes that it is expensive without examining what it fixes.
- **2** — Shows that it addresses at most one of the three faults, and that retrieving 30 passages instead of 8 is likely to make answers worse by diluting the relevant passage and pushing it into the weakest part of a long prompt.
- **3** — Also notes that reserving reply headroom fixes the truncation without any model change, so the proposal buys a larger window to solve a problem caused by not budgeting the one they have.

### 3. The retrieval design

- **0** — Proposes only a different embedding model or chunk size.
- **1** — Proposes hybrid retrieval without saying how the two result lists are combined.
- **2** — Specifies hybrid retrieval with a rank-based fusion, a wide first stage and a re-ranked narrow second stage, and says what each stage is measured on — the first on recall, the second on precision.
- **3** — Also gives an explicit prompt-assembly policy: reserved reply tokens, what is dropped when the budget is exceeded, and where the highest-ranked passage is placed.

### 4. Freshness

- **0** — Leaves ingestion nightly, or proposes running it more often with no analysis.
- **1** — Proposes more frequent ingestion without distinguishing kinds of document.
- **2** — Separates the fifth of the corpus that changes during the day onto its own ingestion path with its own target lag, derives the volume that implies, and leaves the bulk corpus on the nightly schedule.
- **3** — Also makes the lag visible to users where it matters — a document's effective date beside its citation — and says what the assistant should do when asked about a document it knows has changed since it was indexed.

### 5. Communication

- **0** — Unstructured; a reader cannot follow the design.
- **1** — Follows a structure but buries the recommendation.
- **2** — Leads with the verdict on the proposal and the three diagnoses, then supports each with evidence.
- **3** — Also states the strongest argument for the team's proposal — that a bigger window plus more passages is one change rather than four — and says what measurement would settle it.

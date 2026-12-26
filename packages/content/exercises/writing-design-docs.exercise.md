## Prompt

You are the senior engineer on a payments team at a company with 340 engineers.
Reconciliation — matching what the payment processor says it settled against
what your ledger says it captured — runs as a nightly batch job that has grown
from forty minutes to six hours over two years. Twice this quarter it has
overrun into the trading day, and finance has had to close the books on
unreconciled figures.

What you know:

- 4.2 million transactions a day, growing about 6 percent a month.
- The job is a single Python process reading from a read replica and writing
  match results back to the primary. It has no checkpointing: a failure at hour
  five restarts from zero.
- Three processors, each with a different settlement file format and a
  different arrival time between 01:00 and 04:00 UTC.
- Finance needs the previous day's reconciliation complete by 11:00 UTC, which
  is 07:00 for the finance team, and wants to move to continuous
  reconciliation "eventually", but has not asked for it.
- Your team is four engineers. Two are on a payouts project that the VP has
  committed to a customer for the end of next quarter.
- The platform team will not accept a new Kafka topic without a named owner and
  a runbook, and has a six-week lead time on new infrastructure.

Write the design doc. It will be reviewed by two engineers on your team, the
platform on-call lead, your engineering director, and the head of finance —
who is not an engineer and who has to agree to whatever reconciliation
guarantees you end up offering.

Do not design the system in your head and then write it up. Write the document
in the order a reader needs it, state the trade-off you are least comfortable
with, and make at least one rejected alternative strong enough that a reviewer
could reasonably argue for it.

## Rubric

### 1. Audience, and what each reader is being asked to accept

- **0** — One undifferentiated document; no indication that the five reviewers want different things.
- **1** — Names the reviewers, but asks all of them for the same thing — approval of the proposal as a whole.
- **2** — States what each group is being asked to accept and writes the relevant part for them: the engineers get the alternatives argued, the on-call lead gets what lands on their rotation and the runbook that comes with it, the director gets cost and schedule against the payouts commitment, and the head of finance gets the reconciliation guarantee in terms of a close deadline rather than a queue.
- **3** — Also identifies which single reviewer is most likely to block, says what their objection will be, and answers it in the document rather than leaving it for the meeting.

### 2. A problem stated so the solution can be sized against it

- **0** — Describes the job as slow or unmaintainable with no figures.
- **1** — Quotes the six-hour runtime but derives nothing from it.
- **2** — Builds the problem from the numbers given: 4.2 million transactions a day at 6 percent monthly growth, a six-hour job with no checkpointing that cannot start before the last settlement file lands at 04:00 UTC, against an 11:00 UTC close it currently clears with about an hour to spare — and the arithmetic for when growth alone consumes that hour, which at 6 percent a month is under three months, before any incident.
- **3** — Also separates the two distinct failures hiding in one symptom — the job is too slow, and it cannot resume — and shows that they have different fixes with different costs, so the document can propose one without the other.

### 3. Options, including one argued at its strongest

- **0** — Presents a single proposal, or lists alternatives dismissed in a line each.
- **1** — Gives two or three options with a sentence of reasoning per option and no numbers.
- **2** — Presents at least three real options — for example partition and parallelise the existing batch, add checkpointing so a failure resumes, or move to streaming reconciliation — each with what it costs in engineering time against a four-person team already committed, what it is genuinely better at, and the specific reason the losers lose.
- **3** — Writes the strongest rejected option as its advocate would, with the number it turns on, so a reviewer can contest that number rather than re-open the decision; and records at least one option discarded before drafting, with its reason.

### 4. Consequences, constraints, and the trade-off you like least

- **0** — No consequences section; constraints listed, if at all, without saying where they came from.
- **1** — Lists consequences that are all positive, or constraints without separating the given from the chosen.
- **2** — States what gets worse: a new component on someone's rotation, a six-week platform lead time that sits on the critical path, a reconciliation guarantee that changes shape if the design moves toward streaming, and the payouts work that slips if two engineers are pulled. Separates constraints imposed by the platform team and finance from the ones chosen by the author.
- **3** — Also names the trade-off the author is least comfortable with, in the author's own words, and states what evidence would change the recommendation.

### 5. The document as an artefact a reviewer can act on

- **0** — Builds up to the decision; a reader reaching page two still does not know what is proposed.
- **1** — States the decision somewhere prominent but leaves cost, reversibility and the thing to argue with scattered through the document.
- **2** — Opens with the decision, its cost, and the consequence the author most wants challenged; says whether the decision is reversible and prices the review accordingly; shows one diagram of the boundary that is changing rather than the whole system; and circulates as a pre-read with a comment deadline and a stated purpose for the meeting.
- **3** — Also proposes what gets recorded afterwards — the decision, the losing options and their reasons, who agreed, the date — and defines the reconciliation guarantee in language the head of finance could repeat without an engineer present.

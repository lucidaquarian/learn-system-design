## Prompt

A healthcare staffing company has a shipped assistant that answers questions
from nurses about shift rules, pay rates and credentialing requirements, using
the company's own policy documents. It has been live for four months.

How quality is currently handled:

- A spreadsheet of 30 questions that an engineer runs by hand before releases
  and reads the answers to decide if they "look right".
- Thumbs up and down in the product. The dashboard shows 91% positive.
- A prompt instruction: "Only answer using the provided policy documents. If
  you do not know, say so."
- No input filtering. No output checks. Answers stream to the user.

What has happened:

- A nurse was told a credential renewal window was 90 days. It is 60. The
  answer cited no source. It took three weeks and a complaint to find out.
- Legal has asked whether policy text for one client's contract could ever
  appear in an answer shown to a nurse at a different client.
- A model upgrade last month "felt fine" and shipped. Nobody can say whether it
  helped or hurt.

Design the evaluation and guardrail layer. Say what you build, where each piece
sits in the request path, and what you would do first.

## Rubric

### 1. Offline evaluation

- **0** — Suggests more manual review, or more questions in the spreadsheet.
- **1** — Proposes an automated eval set without saying how answers are graded.
- **2** — Defines evals as input, criteria and grader; picks the cheapest grader per case — deterministic assertions for the renewal-window class, a validated judge only where structure cannot capture the criterion — and makes the set run on every change with a comparison against the last run.
- **3** — Also says where the entries come from (the three incidents above, first), how the set is versioned and reviewed, and why it must be kept out of prompts and few-shot examples.

### 2. Online signals

- **0** — Keeps the thumbs dashboard as the quality measure.
- **1** — Adds more rating prompts or a survey.
- **2** — Explains why 91% positive is not an accuracy figure, and specifies at least one measured signal that is — task completion or escalation to a human coordinator — with how it would be instrumented in this product.
- **3** — Also keeps ratings for what they are good for, routing thumbs-down answers into the eval-set intake, and names who looks at the signal and how often.

### 3. Guardrails and placement

- **0** — Strengthens the prompt instruction.
- **1** — Adds an output check without saying where it runs or what it blocks.
- **2** — Separates input and output guardrails and places each correctly: tenant scoping and out-of-scope refusal before the model, structure and grounding checks after it. Explains why the prompt instruction is not a guardrail — it is a request, and nothing enforces it.
- **3** — Also addresses the streaming collision explicitly, choosing buffer-then-check or incremental-with-retraction for this product and justifying it from the cost of a wrong answer about a credential.

### 4. The cross-client question from legal

- **0** — Does not address it.
- **1** — Says retrieval should be filtered by client.
- **2** — Treats it as an isolation requirement enforced at retrieval time with the client as a hard filter, not a ranking signal, and adds an output check that no cited source is outside the caller's scope — because a filter bug is silent otherwise.
- **3** — Also gives legal a testable statement: the specific eval that would fail if isolation broke, and the log that would prove it has not.

### 5. Communication and sequencing

- **0** — A list with no order or reasoning.
- **1** — Ordered, but the ordering is not justified.
- **2** — Starts with the change that would have caught the 90-day error — grounding with visible citations, and the refusal path when nothing is retrieved — and justifies the sequence by the incidents that already happened.
- **3** — Also states what this does not fix, and what the team should expect the first month of real eval scores to look like, so a middling number is not mistaken for a failure of the approach.

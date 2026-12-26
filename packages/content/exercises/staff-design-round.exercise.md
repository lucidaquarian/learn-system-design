## Prompt

You are forty minutes into a staff design round. The prompt was: *"We have six
product teams. Each one sends its own email, SMS and push notifications, each
with its own templates, its own provider accounts and its own unsubscribe
list. Design a notification platform."* No volumes, latency targets or
headcount were given.

Write the round as you would run it. Cover five things.

First, the scoping sentence you would say in the opening two minutes: which of
the available problems you are designing for, why that one, and the redirect
you hand back.

Second, the shape of the system, briefly — this is the cheap part and should
not take most of your answer.

Third, one mechanism taken three levels down, where level three contains
something that is only true of this system.

Fourth, the consequences nobody asked about: who operates it, what happens to
the six implementations that exist, and what you are declining to build.

Fifth, the moment the interviewer suggests something you think is wrong — pick
one and write the exact sentences you would say.

## Rubric

### 1. Scoping an ambiguous prompt

- **0** — Begins designing a generic notification service, or asks for volumes before deciding what the problem is.
- **1** — Asks reasonable clarifying questions but reaches a scope only after the interviewer supplies one.
- **2** — Separates the genuinely different problems hiding in the prompt (duplicate engineering, deliverability and the "did this customer get it" question, compliance exposure across six unsubscribe lists), picks one, and says why.
- **3** — Also commits in a single sentence under a minute, hands back a cheap redirect so the interviewer can change the target without derailing the round, and states what the chosen scope means they will *not* be able to answer.

### 2. Depth on demand

- **0** — Stays at the level of boxes and component names throughout.
- **1** — Goes one level into a mechanism: a queue, a worker, retries, a template store.
- **2** — Takes one mechanism three levels down, where each level adds something the level above did not say — for example per-tenant rather than per-worker quota, and jittered retries.
- **3** — Level three contains something specific to this system rather than to retries in general: that a provider's 429 conflates throttling with a spend cap and the two want opposite responses, or that a retried SMS may already have been delivered and charged, which makes the deduplication key a property of the send request rather than of the provider call. Also names at least one component as deliberately borrowed rather than designed.

### 3. Driving the round

- **0** — Answers only what is asked; the agenda is entirely the interviewer's.
- **1** — Announces a rough plan at the start and then follows questions wherever they go.
- **2** — States what each stretch of the round is for, and closes at least one phase by naming its own exit condition ("this data model is wrong if preferences are per channel per product").
- **3** — Also prices at least one detour out loud, making the cost of answering a peripheral question visible and handing the choice back, and shows at least one place where a new piece of information moved part of the design while leaving the reasoning intact.

### 4. Organisational and migration consequences

- **0** — Design ends at the architecture; no mention of operations or of the existing systems.
- **1** — Mentions that teams will migrate and that someone will operate it, without specifics.
- **2** — Names who carries the pager and what wakes them, treats "accepted for delivery" and "delivered" as needing different objectives, and gives the migration a first team, a facade and a measure of progress.
- **3** — Also names an owner and a date for decommissioning the six existing senders, says what a stalled migration would look like here, and states explicitly that a platform which does not retire the six is worse than the position the company started from.

### 5. Scope cuts and disagreement

- **0** — Either designs everything asked for without objection, or argues a point down at length.
- **1** — Declines something, or disagrees, but without a reason the interviewer can act on.
- **2** — Declines a specific adjacent system with a reason that is about cost or surface area rather than time, and converts one disagreement into a question about a criterion rather than about the option.
- **3** — The scope cut has organisational teeth (a different product, a different compliance surface, a different team) and is distinguished from cutting the core problem; the disagreement is resolved in one or two sentences, the agreed criterion is followed even where it was not the candidate's preference, and the cost of the accepted direction is stated once and not relitigated.

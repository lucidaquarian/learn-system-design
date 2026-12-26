## Prompt

A genomics platform spends $880,000 a month on infrastructure. The invoice
groups it as compute $402k, object storage $168k, egress $121k, managed
databases $97k, logs and metrics $62k, and $30k of everything else. The fleet
runs at 27% average utilisation across three availability zones. Ninety days of
logs are kept hot. Object storage holds 310 TB, of which roughly 80% has not
been read in six months but all of which is subject to a seven-year retention
obligation. The API carries a 99.9% availability objective, and the batch
pipeline has a contractual promise that a submitted genome is analysed within
six hours.

The CFO has asked for 35% off within two quarters. Neither the availability
objective nor the six-hour promise may move. Four engineers are available
half-time.

Produce the plan. Cover what you measure before changing anything; where the
35% comes from, in order, with the arithmetic; which proposals you would refuse
and on what grounds; and what is in place twelve months later that keeps the
number where you left it.

## Rubric

### 1. Measurement before action

- **0** — Starts cutting from the invoice lines directly.
- **1** — Proposes tagging or a cost dashboard without saying what question it answers.
- **2** — Builds a model keyed to inputs somebody controls, splits compute into the share that served work and the share that did not, attributes spend to owning teams, and reports the untagged remainder as its own line.
- **3** — Also adds a per-unit view (dollars per genome analysed, per thousand API requests) and says explicitly which of the absolute and per-unit figures the project will be judged on, settling it in writing at the start rather than at the end.

### 2. Where the 35% comes from

- **0** — Names a single large change expected to deliver the whole target.
- **1** — Lists plausible savings with no sizing, or sizes them without arithmetic.
- **2** — Identifies and sizes at least four distinct sources — idle capacity, storage tiering, egress, telemetry retention, oversized managed instances, dead resources — with a stated utilisation target and the compute saving that follows from it.
- **3** — Also sequences them so cheap, visible wins come first and fund the patience for the slower ones, places committed-use pricing last and sized to the post-rightsizing floor, and reconciles the seven-year retention obligation with tiering by naming the restore time the archive tier implies and who has to accept it.

### 3. Risks refused, with reasons

- **0** — Accepts any saving that does not obviously break something.
- **1** — Mentions risk generally, or defers all risk questions to a later review.
- **2** — Refuses at least two specific proposals and gives the reason in terms of what each actually trades: fewer survivable failures, longer incidents, a removed rollback, or a bounded cost swapped for an unbounded one.
- **3** — Also distinguishes headroom that absorbs failure from headroom that absorbs forecasting error, and shows the arithmetic that says which of the two a given utilisation target is spending; and where a cut does draw on an objective, names the objective and the person who agreed rather than refusing outright.

### 4. The six-hour promise and the batch pipeline

- **0** — Treats batch capacity as fungible with API capacity, or ignores the promise.
- **1** — Notes that batch work matters but applies the same utilisation target to it.
- **2** — Treats the six-hour deadline as its own objective with its own headroom, and identifies which savings (spot or interruptible capacity, deferred scheduling, smaller steady-state fleet) are available to batch precisely because it has slack that the API does not.
- **3** — Also states the queue depth or backlog condition at which the promise is at risk, so that a cheaper arrangement has a measurable trigger for reverting, and notes what a re-run after an interruption costs so that interruptible capacity is costed honestly rather than assumed free.

### 5. Twelve months later

- **0** — No answer, or assumes the saving persists.
- **1** — Proposes repeating the exercise periodically.
- **2** — Gives each team a monthly view of its own spend beside its own traffic, and names one owner accountable for the cost model, the tag coverage and the report.
- **3** — Also defines a unit cost target with a stated ceiling and a monthly reading, separates ownership of the measurement from ownership of the budget so the measurer is not everyone's adversary, and says what the review does when the unit figure breaches — including the case where absolute spend has risen while the unit figure has improved.

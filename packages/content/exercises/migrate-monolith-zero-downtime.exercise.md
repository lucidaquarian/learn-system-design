## Prompt

A telematics company runs `fleet`, a seven-year-old Django monolith. It ingests
position pings from 180,000 vehicles, serves a dispatch console to 2,100 haulage
firms, and produces the compliance reports that regulators require drivers'
employers to keep. One PostgreSQL instance holds 240 tables; the `vehicle` and
`driver` tables are read by every capability in the system. Deploys take 35
minutes and happen on Tuesdays. The ingest path cannot drop pings: a gap in the
record is a compliance finding, not a blip.

The company has committed to independent deploys per capability within two
years. You have seven engineers, which is the number you will have in two years.
There is no window: vehicles move at every hour in every market the company
serves.

Design the migration. Cover what the two constraints rule out before you choose
anything; which capability is extracted first and what that choice is meant to
prove; how the `vehicle` table changes owner while both systems run; the
rollback position at each stage and the single step that has none; and who is
accountable for the monolith for the whole two years.

## Rubric

### 1. Reasoning from the constraints

- **0** — Proposes a plan without reference to the window or the team size, or assumes either can be negotiated.
- **1** — Notes both constraints and concludes "incremental migration" without saying what they forbid.
- **2** — Derives a specific prohibition from each: no step whose rollback is "wait" (long locks, one-shot copies, deploys the old code cannot roll back under), and no more extractions in flight than the team can staff while keeping the monolith alive.
- **3** — Also converts the team constraint into an explicit slice count for the two years and states it as a planning input rather than a risk, and identifies at least one plan the business is likely to propose that the constraints already exclude.

### 2. The first extraction and its defence

- **0** — Picks a capability with no justification, or picks the compliance reporting path first.
- **1** — Picks a low-risk capability and justifies it by low risk or low traffic.
- **2** — Names the riskiest unknown for this system — whether the monolith can become a reader of a table it owns — and picks the smallest slice that tests it, explicitly rejecting the easiest candidate as proving nothing.
- **3** — Also says what result would cause the team to stop and reconsider the approach rather than continue, and separates the question this slice answers from the ones it leaves open, including the ingest path's no-loss requirement.

### 3. Moving ownership of `vehicle`

- **0** — Does not address the shared table, or has the new service and the monolith both writing it indefinitely.
- **1** — Says the new service will "own its data" without a mechanism for the period when both systems are live.
- **2** — Gives an ordered sequence — dual write or change data capture, backfill, verification by comparison, read cutover in stages, then retiring the old write path — and states which system is authoritative at each step.
- **3** — Also tests the boundary with an invariant that must hold (a ping is attributed to exactly one vehicle; a compliance report covers an unbroken interval), states the staleness tolerated by each reader and who agreed it, and gives any temporary cross-database read an end date and an owner.

### 4. Rollback, and the step that has none

- **0** — Treats rollback as redeploying the previous version, or does not mention it.
- **1** — Has a rollback for the cutover but not for the earlier stages.
- **2** — States a rollback position per stage, all expressed as the same kind of change — one configuration value, read the same way by the same people — and gives the error-rate condition that triggers it rather than leaving it to judgement at three in the morning.
- **3** — Identifies the single irreversible step, assigns it a named owner and a planned date, keeps the old copy readable for a stated period afterwards, and says what the plan becomes after that point, since it is no longer a rollback but a forward fix.

### 5. Accountability for two years

- **0** — Does not say who owns the monolith, or assigns it to "everyone".
- **1** — Proposes a shared rota or a rotating duty for the monolith.
- **2** — Gives the monolith a named owner for the whole migration with the authority to refuse changes and the obligation to keep it deployable, and keeps both sides of a slice with the same pair for that slice's duration.
- **3** — Also ties handover of a new service to the day its data moves rather than the day its code ships, names the stall signals that would show the migration has stopped (retired capability flat, new features landing in the monolith, logic accumulating in the facade), and treats a documented decision to stop early — with the remainder owned and budgeted — as a legitimate outcome distinct from a stall.

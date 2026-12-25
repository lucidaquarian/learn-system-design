## Prompt

You own the platform roadmap for a logistics company. The next two quarters
have seven candidate items, and the team is nine engineers across three
sub-teams.

1. **Migrate routing off the legacy geocoder.** The current vendor's contract
   ends in eleven months. The replacement's API is documented but nobody has
   tested whether it supports batch lookups, which routing depends on.
2. **Split the orders database by region.** Needed before the two new
   warehouses open, which is scheduled for Q3 but has slipped twice.
3. **Replace the in-house job scheduler.** The current one has caused four
   incidents in a year. Two teams depend on its API; neither has been asked
   about the replacement.
4. **A self-service deployment pipeline.** Everyone wants it. It touches
   nothing else on this list.
5. **Delete the v1 driver API.** Three external customers still use it. Sales
   has said two of them are "basically ready" to move, and nobody has asked the
   third.
6. **Observability for the routing path.** Would make items 1 and 2 much easier
   to verify, and is largely independent of both.
7. **A shared client library.** Would reduce duplication across the three
   sub-teams. It assumes the sub-teams will adopt it; none has committed.

Produce a sequenced plan for the two quarters. Say which orderings the
dependency graph forces and which you are choosing; state the assumption you
are front-loading and why; show how you would slice the first two items so the
plan can stop early; name your capacity reserve; and write the two or three
sentences you would say when presenting the ordering to a leadership group that
will remember it in six months.

## Rubric

### 1. Separating forced order from chosen order

- **0** — Presents a single chain, or orders the items by their numbering or by team preference.
- **1** — Identifies some dependencies but presents the whole sequence as technically determined.
- **2** — States the small number of genuine dependencies — observability before verifying the routing migration, warehouse dates constraining the regional split, consumer agreement before the scheduler's API changes — and is explicit that most of the list is unforced and therefore a choice being made on some basis.
- **3** — Also names what the unforced items are being ordered by in this plan, and identifies at least one item whose apparent dependency does not survive examination, such as the client library, whose adoption assumption is a commitment problem rather than a sequencing one.

### 2. Front-loading the riskiest assumption

- **0** — Starts with the self-service pipeline or the client library because they are popular and self-contained.
- **1** — Starts with an item that carries risk, without saying what belief is being tested or what failure would cost.
- **2** — Identifies the geocoder's batch-lookup support as the assumption with the worst combination of consequence and ignorance — an eleven-month contract clock, a routing dependency, and nothing yet tested — and puts a small, cheap test of it first, ahead of more appealing work.
- **3** — Also scores the other candidates against the same test rather than asserting one winner: the third v1 customer nobody has asked, the two scheduler consumers nobody has consulted, and the sub-teams' uncommitted adoption of the library are all unchecked beliefs, and the author says which of them deserves a week and which can wait, with reasons.

### 3. Slicing so the plan can stop early

- **0** — Plans the first items as horizontal phases: all the data model, then all the service, then the clients.
- **1** — Mentions incremental delivery without showing what each step would leave behind.
- **2** — Slices the geocoder migration and the regional split so that each step ships something usable — one region or one route type at a time, behind a flag, with the old path still live — and applies the test after each step: if we stopped here, what would we have?
- **3** — Also names what the slicing costs: the dual-read or dual-write seam, the temporary adapter, the extra verification, and the fact that this is deliberately slower if nothing interrupts the plan — then says why that trade is still right given this organisation's history of slipping dates.

### 4. Reserve, and the work that is not on the list

- **0** — Allocates all nine engineers across the seven items for both quarters.
- **1** — Mentions buffer or contingency without a number or a mechanism.
- **2** — States a reserve as a share of capacity, says it is for incidents and late dependencies rather than for the listed items, and explains what consuming it signals and when — including that the scheduler's four incidents a year are a predictable draw on it.
- **3** — Also says who may spend the reserve and how its consumption gets reported mid-quarter, so that a slip is visible in week five rather than discovered in the final fortnight, and names what the author would drop first if it runs out.

### 5. Presenting an ordering that will change

- **0** — Presents the sequence as fixed, or so hedged that it carries no information.
- **1** — Notes that the plan may change, without saying which parts or what would cause it.
- **2** — Attaches confidence per item rather than to the plan, and states the triggers that would reorder it in advance — if batch lookups are unsupported the geocoder work grows and moves, if the warehouse date slips again the regional split moves back — so that a change later reads as the plan working.
- **3** — Also commits to a mechanism rather than a promise: the same artifact updated in place with a visible record of what moved and why, and a named moment each month when that happens, so credibility accrues across quarters instead of resetting with each new deck.

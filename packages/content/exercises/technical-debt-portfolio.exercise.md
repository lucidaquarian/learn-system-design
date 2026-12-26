## Prompt

You have taken over as staff engineer for a 30-engineer product organisation
building a logistics platform. Five teams, one shared Rails application, one
Go routing service, a React front end.

The engineering director tells you the board has asked why delivery has slowed
by "about half" over two years while headcount has grown, and that she has
pushed back on a request for a dedicated six-month "platform renewal"
programme. She wants a different proposal in three weeks.

What you can find out in the first fortnight:

- Of the 23 incidents in the last six months, 9 originated in the order-state
  machine, 5 in the deploy pipeline, 3 in an in-house feature-flag service
  written by someone who left, and 6 spread across everything else.
- Changes to the order-state machine are reverted or hotfixed about a quarter
  of the time. Everywhere else it is about 8 percent.
- Deploys take 55 minutes and need a human to watch them. There are 11 a week.
- The front end is on a framework version that reached end of life four months
  ago. Nobody has been able to upgrade it because 40 components depend on a
  pattern the new version removed.
- Two teams have independently built their own notification code because the
  shared one is "too hard to use".
- Three engineers tell you, unprompted, that they always double their
  estimates for anything touching orders.
- The feature-flag service has not been changed in 14 months. Removing it
  entirely is estimated at 8 weeks.

Produce the proposal. Assume the director will forward it to the board.

## Rubric

### 1. Both numbers, per position

- **0** — Lists problem areas with no quantities.
- **1** — Estimates the work to fix each area but not what leaving it there costs.
- **2** — Gives every position a principal and a measured carrying cost, using the evidence available — incident share, change failure rate, deploy time multiplied by frequency, estimation padding — and converts each into engineer-days per quarter so the positions can be ranked against each other.
- **3** — Also states the uncertainty in each figure and which one would change the ranking if it is wrong, and names the measurement that would settle it.

### 2. Ranking by rate, not by size

- **0** — Orders the work by how bad each area is.
- **1** — Orders by estimated effort or by what the team dislikes most.
- **2** — Ranks by carrying cost and reaches the conclusion the evidence supports: the deploy pipeline and the order-state machine are charging real interest, while the feature-flag service — 8 weeks of principal, untouched for 14 months, and 3 incidents against the order-state machine's 9 — carries the lowest rate of the three and is a position to keep carrying, marked "accepted, not repaying" with its reason and with what would reopen it if its incident share rises.
- **3** — Also treats the end-of-life framework separately, noting that its interest is currently low but has a step change attached to it, which makes it a scheduling question rather than a ranking one.

### 3. Using the quadrant on the right things

- **0** — Treats all of it as one undifferentiated backlog.
- **1** — Labels items with the quadrant but draws no consequence from the labels.
- **2** — Separates the positions that are code problems from the ones that are decision problems — two teams independently rewriting notifications is a signal about ownership and interfaces, not a cleanup item — and says what each type needs.
- **3** — Also addresses the organisational question directly: whether the slowdown is partly five teams in one codebase without clear ownership, and what would be true if it were.

### 4. A funding structure that survives planning

- **0** — Proposes a smaller version of the six-month programme.
- **1** — Proposes a standing allocation without saying what it buys or how it is prioritised.
- **2** — Proposes a standing share of every cycle targeted at the top of the register, plus routing roadmap work through the order-state machine, and argues from the director's own experience why this survives where a dedicated programme does not.
- **3** — Also identifies the one item that genuinely cannot be done incrementally, makes the coherent-at-every-step argument for it explicitly, and asks for it as a bounded funded project with an owner and a date — once.

### 5. Written for the people who decide funding

- **0** — Technical description of each problem.
- **1** — Translates some items into business language, inconsistently.
- **2** — Writes every entry in terms of time, risk and money, with the register showing area, interest, principal, origin and decision — and answers the board's actual question about why delivery halved while headcount grew.
- **3** — Also sets a review cadence with the reason for it, namely that interest rates move when the roadmap moves, and states what the organisation should expect to see in six months if the proposal is working.

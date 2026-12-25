## Prompt

You are interviewing for an engineering manager role. The prompt: "You have two
engineers and twelve months. Build us an internal document signing platform —
contracts out to counterparties, signatures captured, everything auditable. You
will be hiring up to seven more people over the year."

Write the answer. Roughly nine hundred words, in five parts.

First, the service boundaries you would draw, with the on-call arithmetic that
decided how many there are. Second, an effective-capacity estimate: what the
seven hires are actually worth across twelve months once ramp-up and
interviewing are taken out, with your assumptions stated, and what that implies
about which work the two existing engineers do first. Third, what you would
buy, what you would defer and what you would decline, with the price of each.
Fourth, the two or three decisions you would personally go deep on and the
reason each one qualifies, plus two you would deliberately stay out of. Fifth,
three risks, each with a numeric threshold and the cut you would make when it
trips.

Do not design the system in detail. You need enough of a design to sequence
work against, and no more — if a reader cannot tell what the services are, you
have given too little; if you have specified a schema, too much.

## Rubric

### 1. Boundaries chosen against the team

- **0** — Services are drawn purely technically, with no reference to who staffs or operates them.
- **1** — Mentions team ownership, but the number of services is not justified and the rotation implications are not worked out.
- **2** — The number of boundaries is decided by an explicit argument about ownership and on-call load, with the arithmetic shown, and the candidate accepts a technically worse split for that reason.
- **3** — Also states the condition under which the deferred boundary gets drawn — a headcount, a rotation size, a rate of change — so the choice is staged rather than permanent, and names what the merged service will be bad at in the meantime.

### 2. Effective capacity

- **0** — Plans against headcount multiplied by months, or gives no capacity figure.
- **1** — Acknowledges that new hires ramp, but does not quantify it or feed it into the plan.
- **2** — Produces a defensible number well below the headcount arithmetic, with the ramp period, the start months and the interviewing load stated as assumptions rather than smuggled in.
- **3** — Also draws the consequence out: the irreversible decisions are worked by the existing engineers in the first months, and the early hires get work that can be specified in writing, with a reason given for both.

### 3. Buy, defer, decline

- **0** — Everything is built.
- **1** — Something is scoped out, but the three categories are blurred and no price is attached.
- **2** — At least one of each, correctly distinguished — deferred is not declined — and each one carries what it costs: a fee, a quarter of friction, a capability not had.
- **3** — The buy decision is argued as buying scope rather than buying code (a compliance or operational burden removed), and at least one item is declined on grounds of discipline or data rather than effort, with the thing that would change the answer named.

### 4. The depth boundary

- **0** — Either no technical depth at all, or depth distributed evenly across everything.
- **1** — Picks areas to go deep on, but the selection is by interest or difficulty rather than by a stated rule.
- **2** — Applies a consistent test — irreversibility, blast radius, how long an error stays invisible — and names specific decisions to stay out of, not just a general principle of delegation.
- **3** — Articulates why staying out matters beyond time: that a manager reviewing a reversible choice makes it unarguable and removes a judgement call from its owner — and can describe the deep areas at the level of what breaks and how it would be detected.

### 5. Risks with tripwires

- **0** — No risks, or a list of generic worries.
- **1** — Real risks named, but with no threshold and no pre-decided response.
- **2** — Three risks that would genuinely sink the plan, each with a numeric or date threshold and the specific cut that follows when it trips.
- **3** — At least one risk is identified as the kind that cannot be compressed by adding people, and the cuts are drawn from the scope the candidate already marked as deferrable, so the plan degrades along a line decided in advance rather than collapsing.

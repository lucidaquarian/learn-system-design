## Prompt

Your company sells a scheduling product to mid-sized clinics. The platform
runs on a single Postgres primary with a read replica. Over eighteen months,
appointment volume has grown fourfold.

What you know:

- The p99 for loading a day's schedule is 3.1 seconds, up from 900ms a year
  ago. Support tickets mentioning "slow" have gone from 4 a month to 61.
- Two clinics have churned this quarter. Both cited speed in their exit
  interview; one also cited a missing feature.
- Replica lag reaches 40 seconds at the Monday morning peak. A receptionist
  who books an appointment and immediately opens the day view can see a
  schedule without it.
- The fix is to shard by clinic. The engineering estimate is five months of
  known work — two months of dual-write and backfill, then one month of
  cutover per shard group across three groups — plus a one-to-three-month
  unknown for the reporting pipeline, which reads across all clinics and has
  no owner.
- Running cost rises from roughly 18,000 to roughly 29,000 a month.
- During the work, the team can ship approximately one small feature a month
  instead of the usual four.

You have thirty minutes with the chief executive, the head of sales and the
head of customer success. They have asked you to explain "the database
problem". Sales has a seven-figure deal in late-stage negotiation with a
twelve-clinic group, the largest prospect the company has had.

Write what you would say, in the order you would say it. Include the single
picture you would show and its title, your answer to "why does it cost that"
and "why does it take that long", and your response when the head of sales
asks whether it can be ready before the twelve-clinic group goes live in ten
weeks.

## Rubric

### 1. Leading with the consequence

- **0** — Opens with the architecture: the primary, the replica, the sharding plan.
- **1** — Opens with impact, but in technical units — p99 latency, replica lag — without connecting them to anything the audience owns.
- **2** — Opens with the consequence in their terms: two clinics churned, 61 tickets a month against 4, and the growth curve that says this gets worse rather than better; then where the fault lies, what the fix costs, and how risky it is. Keeps the mechanism available for the next sentence rather than leading with it.
- **3** — Also identifies which consequence matters most to each of the three people in the room and orders the opening accordingly, without telling three different stories or softening the same fact differently for each.

### 2. Translating the constraints without talking down

- **0** — Uses an everyday analogy for the database, or removes the numbers to make it easier to follow.
- **1** — Keeps the numbers but leaves them in engineering units: p99, replica lag in seconds, queries per second.
- **2** — Converts each constraint into an observable: 3.1 seconds as what a receptionist experiences with a patient waiting; 40 seconds of replica lag as "a receptionist can book an appointment and then not see it", which is the detail this audience will care most about and the one most likely to be left out as too technical. Keeps every figure and changes the units.
- **3** — Also treats the replica-lag behaviour as a decision for the room rather than a defect to confess: states the window and the observer, says what it would cost to remove and what it would cost to keep, and leaves the choice with the people accountable for customers.

### 3. The picture, and the arithmetic behind the cost

- **0** — Shows the architecture diagram, or a simplified version of it.
- **1** — Shows a single chart or table without a claim attached, or quotes the new monthly figure with no breakdown.
- **2** — Shows one picture carrying one claim, with the claim as its title — the tickets or p99 trend with the threshold marked, or a two-option comparison — and answers the cost question with the model rather than the total: which lines make up most of the increase, which one is largest, and what decision moves it.
- **3** — Also shows the assumptions beside the result so someone can challenge an input rather than doubt the analysis, and names what would make the estimate wrong in each direction, including the possibility that the number is too high.

### 4. The estimate, and the part that is genuinely uncertain

- **0** — Gives "about five months" and defends it, or says the work is complicated.
- **1** — Breaks the estimate into pieces but presents all of them with the same confidence.
- **2** — Decomposes it into the two-month build, three one-month cutovers and the one-to-three-month reporting unknown, and is explicit that the range lives almost entirely in the last piece — and that its cause is an unowned pipeline, which is a staffing question rather than an engineering one. Names the slowdown in feature delivery as part of the cost rather than letting it be discovered later.
- **3** — Also says what would collapse the range and by when: what investigation of the reporting pipeline would cost, what it would buy in certainty, and what the author recommends doing about it this week.

### 5. The ten-week question

- **0** — Agrees to the date, or refuses it flatly without alternatives.
- **1** — Says no with a reason, but offers nothing in its place.
- **2** — Treats it as a real question with a priced answer: asks what the ten-week date is for and what the twelve-clinic group actually needs on day one, then offers the honest levers — a smaller scope that isolates the largest clinics first, a quality-bar option with its consequence stated, and the pieces that do not compress. Does not promise the date while privately planning to miss it.
- **3** — Also names the risk the sales team is actually carrying — that onboarding twelve clinics onto the current primary could degrade service for existing customers, which is a different and possibly larger problem than the deal timeline — and proposes what would have to be true to take that risk knowingly, so the room decides it rather than discovering it.

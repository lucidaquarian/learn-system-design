## Prompt

You have joined a team building an internal risk-review tool used by about
forty analysts. The product director hands you three requirements as fixed:

1. **"99.99% availability."** The tool is used during European office hours.
   One large customer's contract mentions "high availability" without defining
   it.
2. **"Every review decision is strictly ordered across the whole system, and a
   decision is confirmed in under 100 ms from any of our three offices."**
3. **"The risk dashboard must be real time."** Today, one analyst opens it each
   morning to agree yesterday's exposure number with the finance team, and a
   second screen in the operations room shows it all day.

For each requirement: say which of the three kinds it is and how you
established that; price it or show the collision; and give the exact sentence
you would say to the director. Then pick the one you would accept despite
disagreeing, and write the record you would leave behind.

## Rubric

### 1. Classifying the three

- **0** — Treats all three the same way, or rejects all three as unreasonable.
- **1** — Notices that the requirements differ in kind but sorts them by instinct rather than by a test.
- **2** — Identifies one as expensive and coherent, one as internally contradictory, and one as probably unnecessary, applying the question "what breaks if this is not met?" to each.
- **3** — Also notices that the third requirement has two different users with different needs (a daily reconciliation and a continuously watched operations screen), so it may be partly necessary, and says what would settle it.

### 2. Pricing the expensive one

- **0** — Asserts that four nines is unnecessary, or accepts it without comment.
- **1** — States the downtime allowance for four nines without saying what it costs to build or run.
- **2** — Converts the target into structure and cost: 52 minutes a year including deploys and dependency failures, which implies duplicated stateful components, a tested failover, and roughly double the infrastructure plus the operational burden — and contrasts it with the three-nines alternative.
- **3** — Also prices the non-financial cost (velocity: every future change pays for the extra structure), notes that the tool is used in office hours so a target measured over the whole year may be the wrong measurement entirely, and chases the undefined contract language rather than designing to a guess about it.

### 3. Showing the contradiction

- **0** — Treats the ordering requirement as merely hard, or says only "that is not possible".
- **1** — Says the two halves conflict, without the arithmetic that shows why.
- **2** — Shows that a globally ordered write needs agreement among replicas, that a quorum spanning offices pays at least one cross-site round trip, that this round trip takes most of the confirmation budget before any work is done, and that its length is set by the distance between the offices rather than by the budget.
- **3** — Also offers the two coherent systems available instead — order per case or per account and keep the latency target, or keep global ordering and give up the latency or the multi-site write — and asks which half is the real requirement rather than choosing for the director.

### 4. Finding the need under the third

- **0** — Either builds the real-time pipeline or refuses it outright.
- **1** — Suggests a cheaper implementation without establishing what the dashboard is for.
- **2** — Asks what would be done differently with fresher numbers, finds that the morning reconciliation needs a figure that will not move rather than a fast one, and proposes a batch with a visible as-of time and a final marker.
- **3** — Also confirms the need before offering the substitute, and treats the operations screen separately rather than assuming the same answer serves both — naming what would make the cheaper option wrong, such as an automated control that depends on the number.

### 5. Accepting one, and recording it

- **0** — Pushes back on all three, or accepts without any record.
- **1** — Accepts one and says they would "document the decision", without content.
- **2** — Picks a defensible one to accept, gives a reason from the right category (a constraint rather than a choice, a bounded and stated cost, or the clock being worth more), and writes a record naming the decision and its cost.
- **3** — The record also carries a revisit condition that is concrete and checkable (a contract date, a usage threshold, a measured outage), the answer states that the acceptance will not be reopened outside that condition, and it distinguishes this from the failure of accepting in the room and relitigating in the document.

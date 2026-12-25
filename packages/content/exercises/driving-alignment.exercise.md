## Prompt

Four teams at a 200-engineer company each run their own authorisation logic.
Permissions are checked by copy-pasted middleware in three services and by a
hand-maintained policy file in a fourth. A customer audit has found two cases
where a deactivated user retained access for several days, and legal has asked
for a single answer to "who can see what".

You are the staff engineer asked to get a decision made. The realistic options
are a central authorisation service, a shared library with each service
enforcing locally, or a policy engine deployed as a sidecar.

What you know about the people:

- The payments tech lead has said publicly that "a central auth service is a
  single point of failure for everything we do". Payments has the strictest
  latency budget of the four teams.
- The platform team would own whichever option is chosen. They have five
  engineers and are already committed to a Kubernetes upgrade this quarter.
- The team running the policy file is two engineers and a contractor; they have
  said very little in any of the three meetings so far.
- Your director wants "a decision this month" and has not expressed a
  preference between the options.
- The security engineer who found the audit issue is on another continent and
  has attended none of the meetings. Their written comments are the most
  specific in the thread.

Three meetings have happened. Nothing has been decided, nobody has argued
against deciding, and the next meeting is in eight days.

Produce a plan to get this decided and to make the decision stick. Say who you
speak to, in what order, what you ask each of them, what happens in the meeting
and what exists afterwards. Name what you would do if the payments lead will
not commit.

## Rubric

### 1. Diagnosing why three meetings produced nothing

- **0** — Treats the problem as insufficient technical analysis and proposes more investigation.
- **1** — Identifies that a decision is overdue without saying what is preventing it.
- **2** — Identifies that nobody owns closing it, so the default is winning by attrition while everyone believes the matter is still under consideration; and names the absent and near-silent parties — the security engineer and the two-engineer policy-file team — as the states most likely to reopen it later.
- **3** — Also distinguishes which of the four teams is actually blocked on the decision and which is merely affected, and says what that implies about who has to agree before the meeting and who only has to be told after.

### 2. Finding the real objection

- **0** — Takes "single point of failure" at face value and builds an availability argument to defeat it.
- **1** — Speaks to the payments lead, but asks whether they agree rather than what would have to change.
- **2** — Uses questions that surface the underlying concern — what would have to be true, what would you want changed, who should own this — and recognises the plausible candidates here: a latency budget that a network hop might break, ownership landing on a team with no say in the choice, or an objection to the central option that is really an objection to platform's capacity.
- **3** — Also proposes the specific evidence that would settle it rather than argue it — a measured p99 for the hop against payments' budget — and says what happens to the recommendation if that measurement comes back badly, rather than treating the measurement as a formality.

### 3. Sequencing the conversations before the meeting

- **0** — Goes straight to the meeting, or to the director, to have the decision imposed.
- **1** — Speaks to people individually, starting with those likely to support the proposal.
- **2** — Starts with the payments lead, as the most likely blocker, with an ask that can genuinely change the proposal; reaches the security engineer in writing across time zones and brings their position into the room; and makes a point of drawing out the two-engineer team, whose silence is a risk rather than assent. Confirms platform's capacity before proposing that they own it.
- **3** — Also states what makes this socialisation rather than lobbying: the proposal must be able to change as a result, and the decision is still made in the open with the reasoning visible — and names what the author would do if a pre-meeting conversation changed their own mind.

### 4. The meeting, and the possibility that someone will not commit

- **0** — Plans to keep discussing until everyone agrees, or to let the director impose a choice.
- **1** — Plans an agenda without saying how disagreement at the end will be handled.
- **2** — Goes in with the open questions rather than the options, names the criterion each turns on, decides in the open, and uses disagree and commit honestly: the payments objection recorded with a name on it, what would reopen the decision stated as a number, and an explicit check that the person can execute without slow-walking the work.
- **3** — Also handles the case where the payments lead will not commit: distinguishes a genuine blocking objection — a consequence they are not willing to accept, which may legitimately change the decision — from an unresolved ownership or capacity concern, and says what escalation looks like and what it costs in that specific relationship.

### 5. Making it stick

- **0** — Ends with agreement in the room and nothing written.
- **1** — Writes up the decision without the reasoning, the dissent, or an owner.
- **2** — Produces a record with what was decided, the one-line reason, who disagreed and on what grounds, and what would reopen it; posts it where the absent security engineer and the four teams will see it; and names one person accountable for each remaining open item with a date.
- **3** — Also states how the decision will be checked three months later — whether the deactivation gap actually closed, whether the latency budget held — and says what the organisation does if the evidence that would reopen the decision arrives, so that changing course later is a planned outcome rather than an admission.

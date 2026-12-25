## Prompt

A collaborative note-taking product syncs documents between a user's devices
and a server cluster.

- 2.1 million users; a median user has 3 devices, the 99th percentile has 11.
- A note is a list of blocks. Edits are block inserts, deletes and text
  replacements.
- Devices are offline regularly: median offline stretch 40 minutes, p99 is 6
  days. 14% of edit sessions begin offline.
- The store is leaderless across three regions with a replication factor of 3,
  and today resolves conflicts by last-write-wins on a client-supplied
  millisecond timestamp.
- Support receives roughly 400 "my edit disappeared" reports a month. An
  internal audit sampled 200 of them and found 71 were explained by a device
  clock more than 30 seconds off.

Design the ordering and conflict-resolution scheme you would run instead.
State your assumptions before designing, and derive any number your argument
depends on — in particular, anything you claim about the size of what you
intend to store or send.

## Rubric

### 1. Assumptions and derived numbers

- **0** — No assumptions; no arithmetic.
- **1** — States assumptions but does not size anything.
- **2** — States assumptions about edit rate and device churn, and derives the size of the proposed stamp per stored version, in bytes, at both the median and the p99 device count.
- **3** — Also projects that size forward: what a per-device counter costs after a year of device turnover, and therefore whether pruning is required rather than optional.

### 2. Diagnosing the current scheme

- **0** — Replaces last-write-wins without saying what is wrong with it.
- **1** — Says clocks are unreliable, without connecting it to the reported symptom.
- **2** — Connects the mechanism to the evidence: a client timestamp decides the winner, a skewed client therefore wins or loses wrongly, and the audit's 71 of 200 is a lower bound because an edit lost to a correctly-ordered concurrent write looks identical to the user.
- **3** — Also notes what last-write-wins gets right and would be given up — bounded storage, no application resolution code, no conflict surface in the UI — so the replacement is a trade rather than a correction.

### 3. The ordering scheme itself

- **0** — Proposes "use vector clocks" or "use logical clocks" with no mechanism.
- **1** — Names a scheme without saying what is stamped, by whom, or when.
- **2** — Specifies the unit a stamp attaches to (whole note, or block), who increments what, what travels on a sync, and how two stamps are compared to yield before, after or concurrent — and justifies the choice of unit against the edit model.
- **3** — Also addresses identity: what counts as a participant for the purpose of a counter, what happens when a device is reinstalled, and why that choice does not quietly reintroduce unbounded growth.

### 4. Resolving what is genuinely concurrent

- **0** — Treats detection as the whole problem.
- **1** — Says conflicting versions will be merged, with no rule.
- **2** — Gives a concrete resolution rule per edit type — concurrent inserts at the same position, a delete concurrent with an edit of the same block — and says which cases are resolved automatically and which, if any, are shown to the user.
- **3** — Also states the invariant the merge preserves, and names a case the scheme deliberately resolves imperfectly rather than pretending the rule is total.

### 5. Migration and operating it

- **0** — Describes an end state only.
- **1** — Mentions a migration without sequence or compatibility.
- **2** — Gives a path from the current data: what happens to versions already stored with no vector, how old and new clients interoperate during the rollout, and what is measured to show the fix is working — not just the support ticket count.
- **3** — Also names the signal that would show the new scheme failing in its own way, such as the rate of unresolvable conflicts or the stamp-size distribution, with a threshold at which the design would be revisited.

## Prompt

A video platform runs a transcoding pipeline. A job claims a source file, reads
it from object storage, produces six renditions, writes them back, and marks
the job done in Postgres.

Workers are preemptible VMs: the cloud reclaims about 40 a day, with a 30
second warning that the process does not always observe. Transcoding a long
video takes up to 25 minutes. Each worker holds a 60-second lease in Redis,
renewed every 20 seconds, and the team sees roughly one duplicate-output
incident a week — two workers producing renditions for the same job, one set
overwriting the other, occasionally interleaved so that a finished video
contains segments from two encodes.

The team's proposal is to move the lease from Redis to a three-node etcd
cluster and lengthen it to 5 minutes.

Evaluate that proposal and design what you would actually do. Object storage is
S3-compatible with conditional writes available; Postgres holds the job table.

## Rubric

### 1. Diagnosing the duplicate output

- **0** — Attributes the duplicates to Redis being unreliable or to a bug.
- **1** — Identifies that a worker can lose its lease while still running.
- **2** — Traces the specific sequence: the worker is paused or preempted without observing it, renewal stops, the lease expires, a second worker claims the job, and the first resumes and writes — and notes that every component behaved correctly throughout.
- **3** — Also explains the interleaved-segments case specifically: the two encodes write the same object keys at different times, so the damage is not "the loser's work is wasted" but a corrupt artifact that passes every per-request check.

### 2. Judging the proposal on its own terms

- **0** — Accepts or rejects the proposal without separating its two parts.
- **1** — Comments on etcd versus Redis without addressing the lease length.
- **2** — Separates them: moving to etcd improves the lock service's own correctness under partition and gives a monotonic revision to use as a token, while lengthening the lease treats a symptom and makes every genuine preemption cost five minutes of idle work.
- **3** — Also shows that neither part closes the hole, because 25 minutes of work cannot be covered by any lease a preempted worker can be trusted to renew, and the gap between checking the lease and writing remains regardless of which store issues it.

### 3. Fencing at the resources

- **0** — No fencing, or a token checked only by the worker.
- **1** — Proposes a fencing token without saying which component verifies it.
- **2** — Specifies a monotonic token (the etcd revision from the lease acquisition) and the verification at **both** resources: a conditional write on the object keys, and a job-table update guarded by the token so that a stale worker's completion is rejected.
- **3** — Also handles the partial case the token alone does not: a stale worker may have written some renditions before being fenced, so the design must either make rendition keys token-scoped, or define how a half-written set is detected and discarded.

### 4. Fitting the work to preemption

- **0** — Leaves 25-minute units of work unprotected.
- **1** — Suggests handling the preemption signal without a fallback for when it is missed.
- **2** — Breaks the job into segments short enough that a lost lease costs one segment, and explains the resulting trade — more coordination, more objects, cheaper failure — rather than presenting it as free.
- **3** — Also makes the pipeline idempotent per segment so that a re-run produces the same key with the same content, and says what that implies for encoder determinism or for naming by content hash.

### 5. Evidence, rollout and residual risk

- **0** — No way to tell whether the fix worked.
- **1** — Says the incident rate should drop.
- **2** — Names direct evidence rather than the absence of incidents: a counter of fenced writes rejected, which should be non-zero and is the proof the mechanism is live, plus alerting on jobs completed by a worker that no longer holds the lease.
- **3** — Also gives a rollout order that is safe at each step — verification before enforcement, counting rejections before acting on them — and states the risk that remains, including what happens if the object store's conditional write is unavailable.

## Prompt

A document collaboration product runs in `us-east` and `eu-west`. Documents are
partitioned by workspace, and a workspace has a home region. Reads go to the
local replica; writes go to the workspace's home region.

The current request path for opening a document, measured from Frankfurt:

| Step                                   | Where it runs      | Time   |
| -------------------------------------- | ------------------ | ------ |
| Session token validation               | local              | 3 ms   |
| Workspace lookup (which home region)    | `us-east` always   | 88 ms  |
| Permission check for this document      | workspace home     | 88 ms  |
| Document content fetch                  | local replica      | 24 ms  |
| Feature flag evaluation                 | `us-east` always   | 88 ms  |
| Presence: who else is in this document  | local replica      | 11 ms  |
| Audit record write                      | `us-east` always   | 88 ms  |

Two further facts.

- Search is a global index over document titles and bodies, maintained
  synchronously on every write, replicated to both regions. `eu-west` takes 62%
  of all writes.
- A prospective customer requires that their workspaces are stored and
  processed only in the EU. They would be 15% of revenue.

Redesign the request path and the data placement. State your assumptions and
derive any number your argument depends on that the prompt does not supply.

## Rubric

### 1. Classifying each step on the path

- **0** — Proposes a general improvement without going step by step.
- **1** — Identifies that there are cross-region calls.
- **2** — Takes each of the four cross-region steps and assigns it to a specific remedy — move the data, move the decision, or move the work off the path — with a reason for each, and totals the time recovered.
- **3** — Also identifies which step genuinely cannot be moved and why, and states what the path costs after the redesign rather than only what was removed.

### 2. The workspace lookup

- **0** — Leaves it as a cross-region call.
- **1** — Proposes caching without addressing correctness.
- **2** — Recognises it as small, slow-changing routing metadata that belongs replicated in every region, and addresses what happens when a workspace is re-homed — the mapping changes, so staleness here routes a write to the wrong region.
- **3** — Also proposes how that is made safe: a version on the mapping, or the home region rejecting writes it no longer owns, so a stale router fails rather than writing in the wrong place.

### 3. The audit write

- **0** — Leaves it synchronous.
- **1** — Makes it asynchronous without stating what is given up.
- **2** — Queues it locally and replicates after, and states the consequence explicitly: an audit record may be lost if the region is lost before replication, and whether that is acceptable is a compliance question, not an engineering one.
- **3** — Also proposes how to bound the exposure — a durable local queue, a replication lag metric, and a stated bound — rather than treating "asynchronous" as the end of the design.

### 4. The global search index

- **0** — Does not address it.
- **1** — Notes that the index spans partitions.
- **2** — Shows that a synchronously replicated index means `us-east` absorbs `eu-west`'s 62% of writes as well as its own, so the partition does not isolate write load, and proposes an asynchronous searchable copy per region instead.
- **3** — Also states what the asynchronous copy gives up — search results may lag a write by a stated amount — and identifies the one place in the product where that would be user-visible, with what to do about it.

### 5. Residency, and what it breaks

- **0** — Accepts the customer without a design change.
- **1** — Proposes an EU-only deployment with no further analysis.
- **2** — Shows that the home-region partition already supports this for document data, and identifies what does not comply: the replicated search index, the `us-east` feature flag service, and the audit records if they are shipped to one region.
- **3** — Also names a global question the design can no longer answer directly for those workspaces, proposes how it is answered instead, and says what would have to be true for the 15% of revenue to be worth the remaining work.

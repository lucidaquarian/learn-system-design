## Prompt

A company builds software for architectural practices. They want live
collaborative editing in their **specification documents** — long structured
documents of clauses, tables and cross-references that accompany a building
design.

What makes it unlike a generic text editor:

- A specification runs to 400,000 characters across 300 numbered clauses, and
  the numbering is derived: inserting clause 4.2.1 renumbers everything after
  it, and cross-references elsewhere in the document must follow.
- Site engineers work offline for days. Reconnection after a week is normal,
  not exceptional.
- Typical concurrency is 3 to 8 people, but at a deadline it reaches 40.
- Every edit must be attributable to a named person, retained for the life of
  the building, and exportable as a signed revision history.
- Two practices sometimes work on one specification without sharing an
  identity provider.

Design the editing and synchronisation layer. State your assumptions, and
derive any number your argument depends on that the prompt does not give you.

## Rubric

### 1. Assumptions and derived numbers

- **0** — No assumptions; no arithmetic.
- **1** — States assumptions but never quantifies the edit rate or the document's in-memory cost.
- **2** — Derives the operation rate at peak concurrency, the size of a week-long offline queue, and the per-character metadata overhead implied by whichever scheme is chosen, and uses those to justify the choice.
- **3** — Also shows what the numbers rule out: states a concurrency or document size at which the chosen design stops working, and what the next design would be.

### 2. The synchronisation model

- **0** — Proposes locking the document or last-write-wins on the whole text.
- **1** — Names OT or CRDT without engaging with the trade.
- **2** — Chooses one, states what it buys and costs *for this product* — the offline window, the two-practice case with no shared identity provider, the retention requirement — and describes concretely how a concurrent insert and delete at the same position resolve.
- **3** — Also addresses what the chosen model does badly here and how that is mitigated: transform-function risk and the central-server dependency for OT, or tombstone growth and interleaving for CRDTs, with a specific mitigation rather than an acknowledgement.

### 3. Structure, not just text

- **0** — Treats the document as a flat character sequence and stops.
- **1** — Mentions that clauses and references exist without a mechanism.
- **2** — Explains how derived numbering is handled — stored as structure with numbers rendered, rather than as edited text — and how a cross-reference survives a concurrent insert that renumbers its target.
- **3** — Also reasons about concurrent *structural* operations: two people moving the same clause, or one editing a clause another deleted, and says what the system does in each case rather than assuming the character-level model covers it.

### 4. Presence and ephemeral state

- **0** — Sends cursors through the document channel, or omits presence entirely.
- **1** — Separates presence without saying why.
- **2** — Gives presence its own channel, states the opposite requirements explicitly (lossy, latest-wins, no durability, higher rate), and says how a cursor position stays anchored across concurrent edits.
- **3** — Also sizes the presence traffic against the document traffic at 40 concurrent editors, and says what is shed first when a client is bandwidth-constrained.

### 5. Offline reconciliation and what you would watch

- **0** — Assumes reconnection is a reload.
- **1** — Mentions replaying queued operations without bounding the work.
- **2** — Describes the reconnection sequence using a version vector, bounds the queue — compaction before send, or a cut-off past which the client must rebase onto the server state — and names what happens to edits in a section somebody else deleted.
- **3** — Also distinguishes conflicts the system resolves from conflicts it must surface, gives the rule for which is which, and names the signals that reveal trouble early: queue age at reconnect, tombstone share of document size, merges that produced an interleaved result, and the oldest version still admitted.

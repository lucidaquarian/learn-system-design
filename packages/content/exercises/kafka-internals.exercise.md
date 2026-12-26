## Prompt

You are brought in to a payments company whose ledger-update pipeline is
misbehaving. The facts you are given:

- One topic, `ledger.entries`, with **6 partitions**, retention 7 days.
- Producers publish one record per ledger entry. The key is a **UUID generated
  per record**.
- One consumer group, `ledger-applier`, with **12 members**, each applying
  entries to a Postgres balances table. Members commit offsets every 5 seconds
  on a timer, in a background thread.
- Peak load is **9,000 entries a second**. One member measures about 2,400
  entries a second.
- Two symptoms. First, balances for the busiest merchants are occasionally
  wrong by one entry, and a nightly reconciliation job corrects them. Second,
  during the evening peak the group's lag climbs to about 90 seconds and then
  recovers around midnight.

Diagnose both symptoms. Then propose a target design, and say what you would
change first, what it costs, and how you would verify each change worked.

State your assumptions before you design. If you need a number the prompt does
not give you, derive it and show the derivation.

## Rubric

### 1. Reading the capacity numbers

- **0** — Treats the lag as a tuning problem without doing arithmetic.
- **1** — Notices 12 members against 6 partitions but does not connect it to throughput.
- **2** — Computes the real ceiling: 6 partitions means at most 6 active members, 6 × 2,400 = 14,400 a second, which exceeds 9,000 — so raw capacity is not the constraint and six members are idle while lag grows.
- **3** — Also reasons about where the evening lag actually comes from given that headroom, naming skew across partitions or a slow dependency as the candidates, and says which measurement would distinguish them.

### 2. Diagnosing the wrong balances

- **0** — Attributes the incorrect balances to Postgres, to the network, or to a race inside the consumer only.
- **1** — Suspects ordering but does not identify the key as the cause.
- **2** — Identifies that a per-record UUID key spreads one account's entries across all 6 partitions, so two entries for one account are applied concurrently by two members in arbitrary order, and that the ordering guarantee was never being used.
- **3** — Also explains why the symptom concentrates on busy merchants (more entries per account per second raises the chance of two being in flight at once) and why a nightly reconciliation hides rather than fixes it.

### 3. Choosing a key, with its cost

- **0** — Does not propose a key change, or proposes one without consequences.
- **1** — Proposes keying by account without addressing distribution.
- **2** — Keys by account id so that all entries for an account are ordered in one partition, and names the cost explicitly: a merchant that is a large share of traffic makes its partition hot, and no amount of consumer scaling relieves it.
- **3** — Also addresses the migration: changing the key changes the partition a given account lands in, so entries in flight during the switch may be reordered across the cut, and says how to drain or dual-run to avoid that.

### 4. Commits, and what a crash costs

- **0** — Does not discuss commit timing.
- **1** — Notes the 5-second timer without saying what it implies.
- **2** — Identifies that a background timer commits offsets independent of whether the work finished, so a crash can advance the offset past entries that were never applied — loss rather than duplication — and proposes committing after the work instead.
- **3** — Also chooses which failure to accept for a ledger, argues that duplicates are preferable to losses here, and makes the consumer safe to repeat (a unique constraint on entry id, or an upsert keyed by it) rather than relying on the commit never being early.

### 5. Sequencing, cost and verification

- **0** — Lists changes with no order or no verification.
- **1** — Orders the changes but does not say how each is checked.
- **2** — Sequences them by risk and payoff — commit timing and consumer idempotency first because they stop silent loss, then the key, then partition count — and gives a check for each.
- **3** — Also names the signals in advance and what they should read afterwards: per-partition lag rather than group lag, rebalance rate, reconciliation corrections falling to zero, and states what would make them roll a change back.

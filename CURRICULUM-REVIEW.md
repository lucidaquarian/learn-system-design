# Curriculum review

An audit of this course's lesson plan against
[ashishps1/awesome-system-design-resources](https://github.com/ashishps1/awesome-system-design-resources),
a widely used index of system design topics and interview problems.

**Result: 23 lessons added, 118 → 141, across 20 → 22 modules.** The additions are
listed below with the reasoning, along with what was deliberately not added.

A second resource was supplied (a Medium article recommending that repository).
Both `medium.com` and `algomaster.io` — the site the index links to for article
bodies — are blocked by this environment's network egress policy, so this audit
is against the topic index only, not the prose behind it. Anything that would
have required reading those articles is unverified.

---

## What was missing, and where it now lives

### An entire area: API design

The reference index devotes a whole section to API fundamentals. This course had
`api-gateways` — which is infrastructure, not interface design — and
`api-versioning` on the staff track. Nothing taught a core-track engineer how to
design the contract other teams build against.

**New module `m1a-api-design`** (4 lessons): `api-styles` (REST, RPC, GraphQL),
`api-design-principles`, `pagination-and-filtering`, `webhooks-and-callbacks`.

### Availability arithmetic

`slos-and-error-budgets` covered targets; nothing covered where a number like
99.99% comes from, how components compose in series and in parallel, or how to
find the component with no redundancy.

**Added to `m0`:** `availability-and-nines`, `single-points-of-failure`.

### The first scaling decision

The course went from "thinking in orders of magnitude" straight to sharding and
replication, never addressing the choice an engineer actually faces first.

**Added to `m0`:** `vertical-vs-horizontal`.

### Probabilistic data structures

Bloom filters sit under LSM-tree reads, cache admission and crawler dedup — three
things this course already teaches — and were never introduced.

**Added to `m2`:** `bloom-filters`.

### Data movement patterns

`outbox-pattern` covered publishing from a transaction. Missing: reading the
database log instead (CDC), the batch/stream distinction, and the fan-out choice
that decides a news feed's architecture.

**Added to `m4`:** `change-data-capture`, `batch-vs-stream`, `push-vs-pull`.

### How a cluster knows a node is dead

`leases-and-split-brain` assumed failure detection rather than explaining it, and
distributed locking — one of the most commonly misunderstood topics in the field
— had no lesson.

**Added to `m5`:** `failure-detection` (heartbeats, phi-accrual, gossip),
`distributed-locking` (leases, fencing tokens, the Redlock debate).

### Recovery

Chaos engineering was covered; backups were not. RPO and RTO are the two numbers
that define the requirement, and neither appeared anywhere.

**Added to `m6`:** `disaster-recovery`.

### The interview framework itself

`m9-capstones` opened directly with "Design a URL Shortener". The reference index
puts a framework lesson before its problem set, and it is right to: the staff
track had `staff-design-round`, but a core-track learner got no method.

**Added at the head of `m9`:** `answering-a-design-question`.

### Seven more capstone designs

The reference index lists roughly 40 interview problems; this course had 10 core
capstones. The seven added are the ones that exercise a skill no existing
capstone does:

| Added                         | Skill it is the only home for                             |
| ----------------------------- | --------------------------------------------------------- |
| `design-key-value-store`      | Tunable consistency (R/W/N), anti-entropy, hinted handoff |
| `design-web-crawler`          | Frontier prioritisation, politeness, trap detection       |
| `design-job-scheduler`        | Delayed execution, scheduler failover, tenant fairness    |
| `design-proximity-service`    | Geospatial indexing — geohash, quadtree, S2               |
| `design-collaborative-editor` | Concurrent editing — OT versus CRDTs                      |
| `design-ticket-booking`       | Double-booking, reservation with expiry, flash sale       |
| `design-metrics-platform`     | Rollups, downsampling, cardinality explosions             |

These went into a **new module `m10-more-capstone-designs`** rather than growing
`m9` to 18 lessons, so the two are balanced for one fan-out worker each.

### Scope corrections to existing lessons

Two planned lessons had titles narrower than the ground they need to cover:

- `tcp-and-tls` → **`TCP, UDP, and TLS Handshakes`**. UDP was absent from the
  whole course despite HTTP/3 sitting on it.
- `thinking-in-scale` now explicitly carries the latency / throughput / bandwidth
  distinction, which the reference index treats as a core concept and which
  nothing here had claimed.

### Foundations

**Added to `b0`:** `networks-and-addresses` — IP addresses, ports, and the layers
in plain language. The foundations track explained what a server is without ever
explaining how one is reached.

---

## Deliberately not added

- **OSI model as its own lesson.** Folded into `networks-and-addresses`. Reciting
  seven layers is not a skill; knowing which layer a load balancer operates at
  is, and `load-balancers` already teaches that.
- **Checksums.** A paragraph inside `tcp-and-tls`, not a lesson.
- **Peer-to-peer architecture.** Real, but it does not carry its weight against
  the other 141 for this audience.
- **Concurrency vs parallelism.** Already `processes-and-threads`.
- **Most of the reference's 40 interview problems.** Many exercise the same
  skill: Instagram, Twitter and Facebook are all `design-news-feed`; WhatsApp is
  `design-chat`; Dropbox and S3 are `design-file-store`; Netflix and YouTube are
  `design-video-streaming`. The course teaches the skill once and names the
  variants inside the lesson rather than shipping near-duplicate capstones.
- **A reading list of the ten distributed systems papers.** Worth doing, but it
  belongs in the Phase 4 README pass, not as lesson content.

---

## What this costs

Phase 3 fan-out grows by roughly 20%: 23 more lessons, two more module workers.
No new widgets are required — every added lesson reuses the existing catalog, so
the 41-entry widget plan and its ownership assignments are unchanged in size.

The scope contracts (`covers` in `scripts/lib/appendix.ts`) are new, and only
populated for lessons this audit touched. `pnpm scaffold <slug>` writes them into
the MDX as a checklist, so a fan-out worker inherits the intended scope instead
of inferring it from a title. Backfilling contracts for the other 118 lessons
would raise the floor on consistency and has not been done.

---

# Second audit — currency, December 2026

The first audit (above) checked the plan for **completeness** against a topic index. This one
checks it for **currency**: are these still the topics the field is working on?

**Verdict: the fundamentals are sound and need no change. There is one category-level hole and
five smaller drifts.**

Consistent hashing, CAP, Raft, quorums, replication, caching, queues, idempotency, the whole
failure-analysis and org-design spine — none of that has moved. A course that teaches them well
is not dated. The problem is what has appeared _beside_ them since this plan was written.

**On sources.** The searches behind this audit returned mostly interview-prep sites, vendor
blogs and conference talks rather than primary engineering writing or independent surveys.
Where a claim rests on that, it is marked. Numbers quoted by those sources ("more than half of
senior rounds") are anecdotal and are not repeated here as fact.

---

## The hole: no AI infrastructure, anywhere

**Zero of 141 lessons** touch embeddings, vector search, retrieval pipelines, model serving, or
inference cost. For a course whose explicit audience includes engineers preparing for senior
and staff interviews, that is the one gap that would make it read as out of date.

What the prep guides consistently list as now-standard in senior rounds, and where this course
has nothing:

| Topic                                                                      | Nearest existing lesson                                  | Why that is not enough                                                                                                       |
| -------------------------------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Vector search, ANN indexes (HNSW, IVF)                                     | `indexes` (B-tree, LSM)                                  | A different index structure with different failure modes; `bloom-filters` is the closest neighbour and is not it             |
| Embeddings, re-embedding, re-indexing                                      | —                                                        | The re-index-on-model-change problem has no analogue in the course                                                           |
| RAG pipelines: chunk, embed, index, retrieve, re-rank, generate            | —                                                        | A multi-stage pipeline design, and a common interview prompt                                                                 |
| Model serving: batching, KV cache, GPU scheduling, routing                 | `autoscaling`, `stateless-services`                      | GPU capacity does not behave like stateless CPU capacity                                                                     |
| Second-scale latency and per-token cost                                    | `latency-numbers` ladder tops out at cross-continent RTT | A dependency that takes seconds and bills per token breaks the timeout, caching and streaming assumptions the course teaches |
| Semantic caching                                                           | `cache-strategies` (exact-key)                           | Cache hit on _similar_, not _equal_, is a different design                                                                   |
| Token and cost quotas                                                      | `rate-limiting` (request-based)                          | Limiting by request count does not bound spend                                                                               |
| Evaluation, guardrails, hallucination containment                          | —                                                        | Treated by the field as a system-design concern, not only a model concern                                                    |
| Agentic systems: tool orchestration, long-running state, human-in-the-loop | `sagas`, `design-job-scheduler`                          | Related shapes, but neither covers the loop or the approval step                                                             |

## Five smaller drifts in existing lessons

These are scope edits, not new lessons.

1. **`observability` does not name OpenTelemetry.** Its scope says "metrics, logs and traces"
   generically. OTel is now the default instrumentation standard and the lesson should say so.
2. **`rate-limiting` is request-count only.** Needs cost- and token-based limiting as a case.
3. **m8 has no workload identity.** It covers human auth (`authn-vs-authz`, `oauth-and-oidc`)
   and secrets, but not service-to-service identity — mTLS, SPIFFE/SPIRE, short-lived
   workload credentials. `service-mesh` mentions mTLS from the mesh's side, which is not the
   same lesson. Current guidance treats this as the default posture.
4. **No supply-chain security.** Signing, provenance, SBOM. Absent entirely.
5. **No analytical storage.** `batch-vs-stream` covers the processing model but not where the
   data sits: open table formats (Iceberg, Delta), a catalog, and the OLTP/analytics boundary.

## One judgement call, lower confidence

**Cell-based architecture** — partitioning a system into self-contained cells to bound blast
radius, with per-cell deployment and shuffle sharding. `graceful-degradation` and `multi-region`
circle it without naming it. Sources here were secondary blogs rather than AWS's or Slack's own
writing, so this is flagged as my judgement rather than established need.

---

## Proposed change

Tiered, so the first tier can land alone.

**Tier 1 — closes the hole (8 lessons, new module `m11-ai-infrastructure`, core + staff):**
`vector-search`, `embeddings-and-reindexing`, `rag-pipelines`, `llm-serving`,
`inference-latency-and-cost`, `semantic-caching-and-quotas`, `evals-and-guardrails`,
`agentic-systems`.

**Tier 2 — two capstones:** `design-rag-service`, `design-llm-gateway`.

**Tier 3 — the drifts (3 new lessons + 2 scope edits):** `workload-identity` and
`supply-chain-security` into m8; `analytical-storage` into m4; scope edits to `observability`
and `rate-limiting`. Optionally `cell-based-architecture` into m6.

Totals: 141 → 151 at tier 2, → 154 with tier 3.

**Cost.** No new widgets are strictly required — a vector-space visual would help
`vector-search` but existing primitives can carry it. The 13 added lessons are roughly a 9%
increase on a course that is 14/141 written, so the marginal cost is small _now_ and rises with
every module completed. This is the cheapest moment to decide.

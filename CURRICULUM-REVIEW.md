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

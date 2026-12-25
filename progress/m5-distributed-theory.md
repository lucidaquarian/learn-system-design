# m5-distributed-theory

Ten lessons, five widgets. All ten lessons are written, composed, quizzed and
exercised; all five widgets are implemented; nothing in this module is a
scaffold stub.

| Lesson | Words | Widget | Coverage median |
| --- | --- | --- | --- |
| cap-and-pacelc | 974 | CapTriangle | in range |
| consensus-raft | 967 | RaftElection | 90% |
| clocks-and-ordering | 886 | VectorClocks | 85% |
| quorums | 846 | QuorumCalculator | in range |
| leases-and-split-brain | 779 | — | 73% |
| outbox-pattern | 860 | OutboxPattern (m4) | 70% |
| sagas | 846 | SagaOrchestrator | 90% |
| consistency-models (depth) | 1,108 | — | 85% |
| failure-detection | 814 | — | 78% |
| distributed-locking | 957 | — | 85% |

Narration totals run 93.6 s to 109.6 s, inside the 45-120 s bound; cue lists
are ordered and non-overlapping. Every quiz has 5 questions with near-miss
explanations and every exercise has a `## Prompt` and 5 rubric criteria at
levels 0-3.

Every "thin" frame `pnpm coverage` reports is in a closing scene, which is one
sentence on a near-empty frame by design, as in the reference lesson.

## Judgement calls

**Titles.** Four lessons were drafted with titles that read better than the
Appendix's and were changed back, because `pnpm validate` enforces D-031 and
the Appendix is the source of truth: `sagas` is "Sagas and Distributed
Transactions"; `consistency-models` is "Linearizability, Sequential, Causal,
Eventual"; `failure-detection` is "Heartbeats, Gossip, and Knowing a Node Is
Dead"; `distributed-locking` is "Distributed Locks and Why They Are Hard".
`consensus-raft` keeps the Appendix's colon, so its frontmatter title is
quoted. All three copies of each title — Appendix, MDX frontmatter and the
composition's `export const title` — agree.

**`OutboxPattern` is m4's.** `outbox-pattern.mdx` embeds it as declared and
this module did not touch the file. By the time the lesson was written m4 had
already implemented it, and it exposes `mode` as a `useState` initial value
rather than a controlled prop, so the video cannot drive it frame by frame.
The `outbox-pattern` composition is therefore built from primitives only and
the widget appears in the MDX alone. If m4 later makes `mode` controlled, the
video's dual-write and CDC scenes could be replaced by the widget.

**Glossary terms deliberately not defined here.** `dual write`,
`at-least-once delivery`, `change data capture` and `idempotency` are m4's;
`read-your-writes` is m2's. The lessons reference them and the fragment does
not redefine them — `pnpm validate` fails on a term defined twice with
different wording, and it caught the `read-your-writes` collision. `relay` was
renamed `outbox relay` before landing, because a bare "relay" is too generic to
own across 23 modules.

**`RaftElection` draws vote chips, not vote arrows.** Five nodes exchanging
votes is twenty crossing arrows and renders as a scribble; the stills showed
it. Each node carries a chip saying what it did with the current term's
request, which is legible at 1280x720 and still shows the majority forming.

**`QuorumCalculator` draws the worst case deliberately.** The write set is the
first W replicas and the read set the last R, which is not how a client picks
them. If those two particular sets overlap then every pair does, which is what
R + W > N asserts, and it puts the failure on screen rather than leaving it to
be imagined. The widget caption says so.

**`SagaOrchestrator` encodes each scenario as a list of moments** with a
four-character status string per moment rather than simulating the saga. The
statuses are what the diagram needs and nothing more, and a hand-written
timeline is easier to check against the narration than a state machine would
have been.

**Scene boundaries.** `leases-and-split-brain` puts 62 seconds — the pause, the
handover, the late write, the token and the rejection — in one `<Scene>`,
because the narration walks along one timeline and a cut would rebuild it
under the viewer. `quorums`, `sagas` and `consistency-models` do the same
around their widgets and their ladder. This is the CLAUDE.md rule applied, not
an exception to it.

## Defects found by rendering, not by reading

Recorded because the pattern repeats: every one of these passed `pnpm validate`
and `pnpm typecheck`.

- The `Server` and `Database` primitives write their own label at
  `height / 2 + 18`. Three compositions and two widgets put a caption there
  first and had to move it. Worth knowing before positioning anything under a
  node.
- `RaftElection`'s timer bar was `fs(110)` wide against a compact node spacing
  of 106, so the bars overlapped at the narrow layout only.
- `RaftElection`'s split scenario showed "no contact" on the majority side,
  because the heartbeat source was resolved globally from the minority's
  candidate rather than per side.
- In `quorums`, a straight arrow from replica 4 to the hint holder ran through
  replica 5. Routed above the row.
- In `leases-and-split-brain`, the pause was first drawn as a filled box across
  node A's lease bar and read as a hole in the lease. It is now its own strip
  with guide lines down through the rows.
- In `failure-detection`, the four-box cascade was 1,306px wide on a 1,280px
  frame.

## Flagged for review

- **`consensus-raft` timings.** The video says a Raft write costs "a majority
  round trip"; the lesson is careful that this is one round trip to a majority
  of followers, not to all. Worth a second reading for anyone who knows Raft
  well.
- **Phi thresholds.** `failure-detection` gives phi 1 ≈ 10% chance of being
  wrong, phi 2 ≈ 1%, phi 3 ≈ 0.1%. That is the standard reading of the Hayashibara
  paper's log scale and is stated as "roughly" in both the lesson and the
  video, but the exact calibration depends on the distribution assumed.
- **The Redlock section** states the Kleppmann critique and the Sanfilippo
  response and then takes a position (the missing fencing token is decisive,
  not the clock argument). It is a position, held carefully, rather than a
  neutral summary; a reviewer may want it softened.
- **`quorums` sloppy-quorum claim.** The lesson says a sloppy quorum makes
  `R + W > N` "hold arithmetically and mean nothing". True for the owning
  replicas, which is the point; a pedantic reader may want the Dynamo paper's
  own framing alongside.
- **Cross-module risk:** m6 or m7 may want `network partition`, which this
  module defines. If a collision appears at the repo-wide validate, this
  fragment's definition is the one written for `cap-and-pacelc` and can move.

## Known blocker outside this module

At the time of writing, repo-wide `pnpm validate` fails to parse
`packages/content/lessons/slos-and-error-budgets.mdx` (m6-reliability-and-ops):
its `summary:` frontmatter value contains an unquoted colon. Per-slug
validation of every m5 lesson passes. Not fixed here, since it belongs to
another module's worker.

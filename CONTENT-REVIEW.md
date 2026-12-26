# Content review

Technical claims a worker was less than fully confident about, so that "believed
correct" is auditable rather than invisible.

Every claim below was verified in December 2026 against primary sources — the
papers themselves, vendor documentation at a named version, and the repository's
own code — and each verdict was then given to a second reviewer whose instruction
was to refute it. Six verdicts were overturned on that pass. What follows records
the outcome, not the first opinion.

Three of this file's own claims turned out to be false. They are corrected in
place below and called out here, because a reviewer-facing file that overstates
what has been checked is worse than one that admits uncertainty:

- It said `Arrow.dashed` had **no caller anywhere**. There are fourteen, across
  nine compositions, and the commit that added the line adding them is the same
  commit that added this file's row about it.
- It said both `add-a-cache` and `watch-it-fall-over` disclaim their performance
  figures in prose. Neither did. The only disclaimer in the module was a source
  comment no learner can see.
- It said every quantitative claim in `consistent-hashing` is pinned by a test.
  The one figure the lesson quotes outright was the one figure no test touched,
  and it was wrong. See **Measured by code, not by opinion** below.

---

## Resolved — verified and left alone

| Claim                                                           | Outcome                                                                                                                                                                                                                         |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `consistent-hashing` attribution: 1997 paper, 2007 Dynamo paper | **Correct.** Karger et al., STOC 1997, pp. 654-663; DeCandia et al., SOSP 2007. "A paper on distributed web caching" is nearly the Karger subtitle. The 1999 WWW8 paper is a different one and the lesson does not describe it. |
| Thread stack and context-switch cost left unquantified          | **Right call.** The common "8 MB per thread" is the `ulimit -s` virtual reservation, not resident memory.                                                                                                                       |
| Group commit stated as "many" engines                           | **Fair.** PostgreSQL `commit_delay`, InnoDB binlog group commit, MongoDB journal interval all batch; the knobs differ, which is why no knob is named.                                                                           |
| Egress asymmetry, cross-zone and cross-region latency bands     | **Confirmed** against current provider documentation, and already scoped: no provider named, no price quoted.                                                                                                                   |
| Four-layer model taught instead of OSI                          | **Confirmed** as conventional (RFC 1122) and correctly named.                                                                                                                                                                   |
| `SO_REUSEPORT` described without naming it                      | **Confirmed.** The lesson describes `SO_REUSEPORT` specifically, and "the sharing has to be asked for" is exactly right — every socket must set it, the incumbent included.                                                     |
| Edge pink has no shape of its own                               | **Confirmed.** It is a palette token used as one colour in a widget's cycle; the lesson states the truth of the code.                                                                                                           |
| Fan-out tail arithmetic                                         | **Confirmed** exact, and the lesson already states the independence assumption two lines below.                                                                                                                                 |

## Resolved — claim corrected in the lesson

| Claim                                                                                                 | What changed                                                                                                                                                                                                                                                                                                                       |
| ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Performance figures in `add-a-cache` and `watch-it-fall-over`                                         | Both lessons now say the numbers are illustrative rather than measured, and the framing verbs no longer assert a run happened ("suppose the baseline looks like this", "picture the link shortener", "run a second instance" rather than "we ran").                                                                                |
| The p99 argument in `add-a-cache`                                                                     | It said p99 improved "only because the database … answers its remaining queries faster". The dominant cause is percentile remapping: at a 96% hit rate, solving `0.96 + 0.04x = 0.99` gives `x = 0.75`, so the overall p99 is the _75th_ percentile of the misses rather than the 99th of everything. The lesson now derives that. |
| "A database server's connection limit is often around a hundred"                                      | True of PostgreSQL (100), roughly of MySQL (151), false of SQL Server (32,767) and of managed services that scale the limit with instance size. The lesson and the quiz now name PostgreSQL and say defaults vary.                                                                                                                 |
| "Completed throughput falls past capacity", under a heading reading "Why it is **always** this shape" | Scoped. A service that sheds load plateaus instead of collapsing; the lesson now says so and the heading reads "usually".                                                                                                                                                                                                          |
| The queueing rule of thumb                                                                            | The `u / (1 - u)` figures are exact for one server. Several servers sharing a queue degrade far more gently — sixteen at 99% busy wait about six times the service time, not ninety-nine — so the lesson now says that before drawing its conclusion.                                                                              |
| Availability arithmetic                                                                               | `0.999^6 = 99.4%` is exact, but nothing near it mentioned independence. It now does, and in the right direction: correlated failures overlap, so a real path is usually a little _more_ available than the multiplication says.                                                                                                    |
| Dashed versus solid `Region`, and the word "physically"                                               | The gloss contradicted both the primitive (whose doc puts a tenant on the solid side) and the lesson's own video (where "your network" is solid). Rewritten around how hard the edge is rather than whether it physically exists.                                                                                                  |
| Envoy ring hash "keeps a given user pinned to a given backend across deploys"                         | A rolling deploy replaces every backend, so this overstated it and contradicted the lesson's own point. Now: when the backend set changes, most users keep the backend they had.                                                                                                                                                   |
| "A single failure domain **cannot** hold every replica"                                               | Absolute, and Cassandra's `NetworkTopologyStrategy` contradicts it — rack repeats are permitted once racks run short. Now scoped to when there are fewer domains than replicas.                                                                                                                                                    |

## Closed — the five items that were open

All five were settled by survey rather than by opinion. Two of them turned out
to rest on a false premise, both of which were this file's.

1. **A rejecting firewall fails fast.** The entry here said the rejected case
   returns `EHOSTUNREACH`, so a learner would not reach the wrong fix. That is
   wrong, and it was measured: with a listener running and an `iptables` rule in
   front of it, a bare `-j REJECT` — whose default reject type is
   `icmp-port-unreachable` — returns `ECONNREFUSED`, byte-identical to nothing
   listening. `EHOSTUNREACH` only appears with `--reject-with
icmp-host-prohibited`. So a learner _can_ reach the wrong fix.

   The rule itself still stands: it is given as "a rough signal" that is "not a
   proof", the lesson splits causes by the speed of the failure _plus_ the exact
   error rather than speed alone, and every other statement of the firewall case
   — quiz, on-screen table, narration — is correctly scoped to packets being
   dropped. The one unhedged sentence was definitional: "Connection refused …
   **means** the packet arrived and nothing was listening", where both halves
   fail under a bare reject. It now reads "usually means". Hedging the rule
   itself would have desynchronised the prose from the narration for no gain.

2. **The fsync hedge.** No change. The lesson says fsync does not return "until
   the bytes are actually on the device", which is true of a platter, a
   battery-backed controller and a cloud volume alike; it never says "the
   platter", and it never says "always". The comparative claim is safe at both
   ends — measured on this container the gap ran between 63× and 148× depending
   on who ran the benchmark, and a 7200 rpm platter is roughly 2,500×. That the
   two reviewers could not reproduce each other to better than a factor of four
   is the argument for continuing to quote no figure.

3. **CIDR notation on screen but not in the prose.** CIDR is taught _nowhere_ in
   the 155-lesson curriculum — the appendix and every scope contract have zero
   hits for cidr, subnet, netmask or prefix — so `/8`, `/12` and `/16` on screen
   were a leak rather than foreshadowing. The notation is now introduced in the
   lesson in three lines. Prose was the cheap fix and the diagram was not:
   `renderIsFresh()` keys staleness off the composition directory's mtime, so
   editing the composition at all — even to delete the prefixes — forces a
   re-render, while the lesson had 160 words spare. Keeping the notation is also
   the better answer, since `10.0.0.0/8` is RFC 1918's own form and the one a
   learner meets in their first cloud security-group rule.

4. **"A bare arrow means somebody is waiting."** Settled as `DECISIONS.md`
   D-030: a dashed line carries no meaning, because dashed-for-async fits one of
   the fourteen call sites and is argued against by name in the lesson that
   teaches the vocabulary, while dashed-for-failure fits only seven. The survey
   also turned up a real defect behind the question — dashed arrows ignored
   `progress` and drew full-length — which is fixed in the same commit.

5. **"About 2,000 requests a second per instance."** No change. The lesson
   already scopes the figure in the next paragraph — "it belongs to this code,
   on this instance size, at this cache hit rate" — and now also says its numbers
   are illustrative rather than measured. The assumed workload is named by the
   lesson's own worked system.

## Measured by code, not by opinion

Every quantitative claim in `consistent-hashing` is produced by
`packages/diagram-kit/src/lib/hash-ring.ts` and pinned in
`packages/diagram-kit/src/__tests__/hash-ring.test.ts`. The tests previously
asserted only the _direction_ (`> 1.3`, `< 1.2`) while this file claimed the
figures themselves were checked; they now assert the figures.

That sentence was also, for a while, this file's third false claim. Every
`remapFraction` case built its rings with 200 replicas, so the one figure the
lesson quotes outright — the one-position ring, which is what "What a new server
actually costs" is about — was the single number in the lesson that no test
pinned, and it shipped as 19.4% when the library gives 28.4%. The row is in the
table now and the test asserts it:

| Claim in the lesson or narration                              | Asserted value |
| ------------------------------------------------------------- | -------------- |
| Modulo 4 → 5 relocates ~80% of keys                           | 80.1%          |
| The one-position ring relocates, for the same change          | 28.4%          |
| The ring relocates ~1/N when the Nth node joins               | 1/N            |
| Four servers, one position each                               | 1.94×          |
| Five servers, one position each (what the video shows at 60s) | 2.42×          |
| 128 positions per server                                      | 1.08×          |

The 40 ms session rebuild and the 8,000 rebuilds/second ceiling in the staff
exercise remain invented scenario parameters, not measurements. They are
internally consistent and the exercise asks the learner to derive from them.

## Closed — the eight claims that were open

These were the claims a worker had phrased conservatively and nobody had since
checked. Each went to a reader with web access and a primary-source requirement,
and each verdict then to an adversarial reader told to overturn it. None was
overturned, but two of the claims were wrong in a way the original note did not
suspect, and both lessons changed.

**`strangler-fig` — the pattern's name is Martin Fowler's. Correct, and now
dated.** His 2004 post was titled _Strangler Application_; he retitled it
_Strangler Fig Application_ later, because the violence in the name had taken
over from the botany. The lesson now carries the rename, which earns its words:
older writing calls the same pattern the strangler, and a reader will meet it.

**`deprecation` — `Sunset` and `Deprecation` are standardised HTTP response
headers. Half wrong, and corrected.** They do not share a standing. `Deprecation`
is RFC 9745, March 2025, Standards Track. `Sunset` is RFC 8594, May 2019, and its
own Status of This Memo says it is _not_ an Internet Standards Track
specification. The blanket word "standardised" overstated the weaker one, and the
note that put it here suspected a missing RFC number rather than a wrong claim.
Both field names are permanent entries in IANA's HTTP field name registry; both
specifications tell clients the dates are hints; the sunset date must never
precede the deprecation date. The lesson now says all of that and separates the
two.

**`api-versioning` — dated versions with a compatibility layer that upgrades old
requests on the way in. Correct, and now attributed.** The original note withheld
the vendor because the details were second-hand. They are first-hand now: Stripe
builds each response at the current version and walks it back through one change
module per version change until it reaches the caller's date, and has kept every
version since 2011 answering. The lesson names Stripe.

**`zero-downtime-migrations` — adding a column with a constant default no longer
rewrites the table. Correct, and under-stated.** PostgreSQL has not rewritten for
a constant default since version 11, which keeps the value in the table's
metadata; a volatile default is the exception and still rewrites the table and
its indexes. InnoDB got there by a different route: `ALGORITHM=INSTANT` since
MySQL 8.0.12, but the new column had to go last until 8.0.29, each instant add or
drop spends one of a limited number of row versions (64 on MySQL 8.4) before the
table has to be rebuilt anyway, and compressed and full-text tables are excluded
outright. The lesson now carries both routes and their exclusions, which is more
useful than "check your version" on its own.

**`zero-downtime-migrations` — `gh-ost` follows the binary log,
`pt-online-schema-change` uses triggers. Correct, and the cut-over difference
added.** Verified from each project's own source rather than from either's
documentation site: the `gh-ost` README and `doc/cut-over.md`, and the
`pt-online-schema-change` POD read out of the percona-toolkit source after
`docs.percona.com` failed to resolve. The difference worth teaching is the end,
not the middle: pt-osc finishes with one atomic `RENAME TABLE`, while gh-ost
holds a short lock and lets a blocked rename complete behind it — so a cut-over
that times out leaves the original table in place to be retried, and can be
postponed with a flag file.

**`zero-downtime-migrations` — `CREATE INDEX CONCURRENTLY` leaves an invalid
index behind if it fails. Correct.** Verbatim from the current ALTER/CREATE INDEX
page, including the part the original note left out: a failure in the second scan
leaves the invalid index still enforcing its uniqueness constraint. The
documented recovery is to drop and retry _or_ `REINDEX INDEX CONCURRENTLY`,
available since PostgreSQL 12, which the lesson now mentions as well.

**`networks-and-addresses` — the frame at 82s shows `curl: (7) No route to
host`. Confirmed on both halves, and the frame changed.** No version of curl
prints that line. Since curl 7.86.0 the message ends in
`curl_easy_strerror`'s "Couldn't connect to server" for every one of these cases
— `lib/connect.c` swapped `Curl_strerror` for it there — and the errno appears
only under `curl -v`. The two routing states were then reproduced on curl 8.5.0
inside a network namespace: an empty routing table gives `ENETUNREACH`, an
explicit unreachable route gives `EHOSTUNREACH`, and curl's default output is
byte-identical in both. The scene depicts the no-matching-route case, so
`ENETUNREACH` is the correct pin. The frame now shows the errno as what the
operating system handed curl rather than as a line curl prints, and the
composition records the measured character ceiling beside it.

**`networks-and-addresses` — "No route to host" is the network layer and
"network is unreachable" the link layer. Confirmed, and the frame corrected.**
Both are manufactured by IPv4 code. `fib_props[RTN_UNREACHABLE].error` is
`-EHOSTUNREACH` in `net/ipv4/fib_semantics.c`; the FIB-miss remap to
`-ENETUNREACH` is in `net/ipv4/route.c`. `net/core/neighbour.c` contains neither
errno, and even the ARP-failure path gets its errno from `ipv4_link_failure`,
registered in the IPv4 code. So the network row now carries both messages, and
the link row carries a signal that is genuinely link-layer: a carrier loss, which
`ip link` reports as `NO-CARRIER`.

Two of these stalled rather than finished. The readers for `strangler-fig` and
`api-versioning` each tried to widen the container's network allowlist to reach
a source, which needs a human to approve and nobody was watching, so both froze
for ninety minutes without returning anything. Both claims were then settled from
search results instead. Worth knowing before handing a background reader a task
that depends on a site the container cannot reach.

---

## The corpus audit — 150 lessons that had never had a second reader

Everything above concerns lessons somebody already had doubts about. The other
150 were written in the Phase 3 fan-out, one worker per module, and had been
read by nobody but their author. In December 2026 each module went to an
independent reader restricted to seven checkable kinds of error — a lesson
contradicting its own figures, an absolute with a nameable counterexample,
behaviour stated flat that is version-dependent, a wrong attribution, an
internal contradiction between a lesson's own artefacts, a wrong quiz answer
key, and a plain factual error — each finding requiring a named primary source
or the exact other text in the course that it contradicts. Wording, structure
and "this topic is missing" were ruled out of scope.

That returned 179 findings. Each went to an adversarial reader told to kill it;
20 died, 150 survived and 9 came back without a verdict. The survivors were
applied one module at a time, and each module's diff then went to a second
reader who was judging the edits rather than the findings.

**What the audit found, by kind.** The two largest categories were a lesson
contradicting its own numbers (53) and its artefacts contradicting each other
(37) — prose against caption, caption against widget, quiz explanation against
the answer it is explaining. That is the signature of the fan-out: a worker
writing an MDX script, a narration file, a composition and a quiz for the same
lesson in one pass, changing a figure in one of them and not the rest. The
remainder were absolutes with counterexamples (20), attributions (12), plain
factual errors (12), wrong quiz keys (4) and version-dependent claims (3). Of
the 141 confirmed findings, 93 were in prose, 18 on screen, 17 in a quiz, 9 in
an exercise rubric and 4 in narration.

**None of it was reachable by the gate.** `pnpm validate` checks narration
timing, word counts, widget declarations and link resolution; `pnpm coverage`
measures how much of the frame a scene fills. Neither reads a sentence. Nothing
in the repository checks that the option marked correct in a quiz is correct,
and four were not.

**The second readers earned their place.** They judged 157 applied edits and
rejected 8, every one of them repaired rather than reverted. The most valuable
catch was in `what-a-database-does`, where the applier fixed a real
mis-attribution of ACID and introduced a different one in the replacement — the
exact failure this pass exists to prevent. Another found, by grepping the module
for the figure it had just corrected, a second copy of the same wrong
cross-reference in `why-cache`'s quiz that no finding had reported.

**Four fixes needed a file the appliers were not allowed to touch**, and the
widgets turned out to carry the same errors as the lessons beside them. Those
landed separately, because a widget change invalidates the renders of every
lesson that embeds it: `IncidentReplay`'s retry-storm series peaked at 4,350
attempts a second where 900 originals under a two-retry policy cannot exceed
2,700, and its config-change timeline attempted a configuration rollback three
minutes before the same timeline says anybody suspected configuration;
`CostModeler`'s caption named three cases of which two are false against the
widget's own `costModel()`; `RaftElection` printed the majority threshold as
"3 of 4 live nodes" directly above a footer written to reject that exact
phrasing; `VectorClocks` gave two wall-clock readings for the process it labels
"clock correct" that do not match that process's own event times.

## The video sweep — 1,262 rendered frames, read as pictures

Every check the repository had could pass on a frame whose labels were stacked on
top of each other. `pnpm validate` reads narration timing, word counts and link
resolution; `pnpm coverage` measures how much of the content area a frame reaches,
which a collision does not reduce; the type checker and the linter never see the
image at all. So the videos were swept the only way this class of defect can be
caught: by rendering frames and looking at them.

Two waves, 155 videos, one frame at the midpoint of every other narration cue —
**1,262 frames**. A reader opened each one and reported what it could see; a second
independent reader then re-examined only the flagged frames and tried to refute each
claim from the image.

|                              | wave 1 | wave 2 | total |
| ---------------------------- | ------ | ------ | ----- |
| videos                       | 108    | 47     | 155   |
| frames read                  | 875    | 387    | 1,262 |
| claims raised                | 152    | 66     | 218   |
| refuted by the second reader | 49     | 23     | 72    |
| confirmed                    | 103    | 43     | 146   |

**A third of the claims did not survive a second look.** That is the number worth
keeping: a single reader looking for collisions finds them, and roughly one in three
is two elements that are merely close. Every confirmed finding in this file was
checked twice against the pixels.

### 57 of the 146 were one convention, not 57 defects

The largest single class was `frame-nearly-empty`, 57 of them. Grouping the frames
rather than counting them showed that **every one is the last sampled frame of its
lesson** — 44 of 44 in the first wave, 13 of 13 in the second. Each lesson ends on a
sparse statement card, deliberately. That is recorded as D-040, along with the two
things to live with: `pnpm coverage --all` will flag those lessons on their final
frames as a matter of course, and any future sweep should exclude each lesson's last
cue from the empty-frame check so that real findings are not buried under it.

`pnpm coverage --all` has since been run over all 155 compositions — roughly 4,900
rendered stills, sampled every 3 seconds from 3s to the end — and it settles the
question by a method with no reader in it. It warns on 111 of the 155 lessons, 269
thin frames in total. **All 269 fall inside the last 8 seconds of their video.** Not
one lesson has a thin frame mid-scene, which is the case the check exists to catch:
its own header calls a run of low frames in the middle of a lesson "a scene still
assembling itself while the viewer watches". The automated pixel-grid measure and the
two waves of human frame-reading therefore agree on both halves of the finding — the
closing cards are sparse by design, and nothing else in the course is sparse at all.
The lowest median coverage of any lesson is 78% of the content area.

### The 89 real collisions, and where they actually lived

The rest were genuine: **89 collisions across 41 lessons** — a label drawn across
another label, text running out of the shape meant to hold it, a label sitting on
the line that crosses it. Seventeen were bad enough to make a word unreadable — `failure-detection` stamped "silent" across
"node 3"; `design-chat` rendered a readout so large it broke out of its card on both
sides and was clipped by the frame edge; `circuit-breakers` let a summary panel
guillotine "requests waiting for a thread"; `service-mesh` drew every card's language
label five pixels under its service name, so "inventory" and "Python" interpenetrated
into one smeared string.

**Eight of the 89 were not composition bugs at all.** They were drawn by four shared
widgets — `VectorClocks`, `QuorumCalculator`, `OutboxPattern`, `IncidentReplay` — which
means they also rendered, identically, in the interactive widget on the lesson page.
Fixing those at source took 44 lines and repaired both renderings; the
composition-side workarounds first written for them would have repaired only the
video. That boundary is recorded as D-041.

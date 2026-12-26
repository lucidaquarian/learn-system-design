# Content review

Technical claims a worker was less than fully confident about, so that "believed
correct" is auditable rather than invisible.

Every claim below was verified in December 2026 against primary sources — the
papers themselves, vendor documentation at a named version, and the repository's
own code — and each verdict was then given to a second reviewer whose instruction
was to refute it. Six verdicts were overturned on that pass. What follows records
the outcome, not the first opinion.

Two of this file's own claims turned out to be false. They are corrected in place
below and called out here, because a reviewer-facing file that overstates what has
been checked is worse than one that admits uncertainty:

- It said `Arrow.dashed` had **no caller anywhere**. There are fourteen, across
  nine compositions, and the commit that added the line adding them is the same
  commit that added this file's row about it.
- It said both `add-a-cache` and `watch-it-fall-over` disclaim their performance
  figures in prose. Neither did. The only disclaimer in the module was a source
  comment no learner can see.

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
figures themselves were checked; they now assert the figures:

| Claim in the lesson or narration                              | Asserted value |
| ------------------------------------------------------------- | -------------- |
| Modulo 4 → 5 relocates ~80% of keys                           | 80.1%          |
| The ring relocates ~1/N when the Nth node joins               | 1/N            |
| Four servers, one position each                               | 1.94×          |
| Five servers, one position each (what the video shows at 60s) | 2.42×          |
| 128 positions per server                                      | 1.08×          |

The 40 ms session rebuild and the 8,000 rebuilds/second ceiling in the staff
exercise remain invented scenario parameters, not measurements. They are
internally consistent and the exercise asks the learner to derive from them.

## Open — s1-designing-for-change

Written in wave 3, not yet verified by a second reader. Each was phrased
conservatively in the lesson rather than left to sound certain.

| Claim                                                                                                | Where                      | Why it is here                                                                                                                                                                            |
| ---------------------------------------------------------------------------------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The strangler fig pattern is named after the plant and the name is Martin Fowler's                   | `strangler-fig`            | The attribution is standard. The date and original wording could not be checked offline, so no date is given and the phrasing does not quote him.                                         |
| `Sunset` and `Deprecation` are standardised HTTP response headers                                    | `deprecation`              | Both are. RFC numbers are deliberately omitted rather than risk citing the wrong one; a reviewer with access should add them.                                                             |
| Dated API versions with a compatibility layer that upgrades old requests on the way in               | `api-versioning`           | Described as a technique without naming the vendor that popularised it, because the details of that implementation are second-hand.                                                       |
| Adding a column with a constant default no longer rewrites the table on current PostgreSQL and MySQL | `zero-downtime-migrations` | True on recent majors and false on older ones. The lesson says to check your own version rather than naming one, and the exercise rubric asks the candidate to verify rather than assume. |
| `gh-ost` follows the binary log; `pt-online-schema-change` uses triggers                             | `zero-downtime-migrations` | Stated as fact and believed correct. Worth a check by someone who has run both.                                                                                                           |
| `CREATE INDEX CONCURRENTLY` leaves an invalid index behind if it fails                               | `zero-downtime-migrations` | Believed correct for PostgreSQL. The remedy given (drop and rebuild) is the documented one.                                                                                               |

## Open — b0-how-software-runs

Raised by the frame review of the re-composed Phase 2 videos (December 2026),
not by the worker who wrote the lesson.

| Claim                                                                                          | Where                                                   | Why it is here                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Connecting to a private address from outside its network returns `curl: (7) No route to host`  | `networks-and-addresses`, the three-causes scene at 82s | Stated more precisely than it can be. `curl: (7)` is `CURLE_COULDNT_CONNECT` and the text after it is the operating system's errno: `EHOSTUNREACH` prints "No route to host", `ENETUNREACH` prints "Network is unreachable". Which one you get depends on whether the kernel has no matching route at all or has one whose next hop will not resolve, so an unroutable private address commonly gives the second, not the first. The lesson prose at line 144 already hedges ("No route to host, or a timeout"); the frame does not. A reviewer who can run both cases should pin the message or soften the frame. |
| "No route to host" belongs to the network layer and "network is unreachable" to the link layer | `networks-and-addresses`, the layers scene at 38s       | Both errnos are raised by the IP layer; neither is a link-layer message. The split is a teaching simplification that the lesson does not flag as one.                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

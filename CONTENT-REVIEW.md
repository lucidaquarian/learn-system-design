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

| Claim                                                                   | Outcome                                                                                                                                                 |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `consistent-hashing` attribution: 1997 paper, 2007 Dynamo paper         | **Correct.** Karger et al., STOC 1997, pp. 654-663; DeCandia et al., SOSP 2007. "A paper on distributed web caching" is nearly the Karger subtitle. The 1999 WWW8 paper is a different one and the lesson does not describe it. |
| Thread stack and context-switch cost left unquantified                  | **Right call.** The common "8 MB per thread" is the `ulimit -s` virtual reservation, not resident memory.                                                |
| Group commit stated as "many" engines                                   | **Fair.** PostgreSQL `commit_delay`, InnoDB binlog group commit, MongoDB journal interval all batch; the knobs differ, which is why no knob is named.    |
| Egress asymmetry, cross-zone and cross-region latency bands             | **Confirmed** against current provider documentation, and already scoped: no provider named, no price quoted.                                           |
| Four-layer model taught instead of OSI                                  | **Confirmed** as conventional (RFC 1122) and correctly named.                                                                                           |
| `SO_REUSEPORT` described without naming it                              | **Confirmed.** The lesson describes `SO_REUSEPORT` specifically, and "the sharing has to be asked for" is exactly right — every socket must set it, the incumbent included. |
| Edge pink has no shape of its own                                       | **Confirmed.** It is a palette token used as one colour in a widget's cycle; the lesson states the truth of the code.                                    |
| Fan-out tail arithmetic                                                 | **Confirmed** exact, and the lesson already states the independence assumption two lines below.                                                          |

## Resolved — claim corrected in the lesson

| Claim                                              | What changed                                                                                                                                                                 |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Performance figures in `add-a-cache` and `watch-it-fall-over` | Both lessons now say the numbers are illustrative rather than measured, and the framing verbs no longer assert a run happened ("suppose the baseline looks like this", "picture the link shortener", "run a second instance" rather than "we ran"). |
| The p99 argument in `add-a-cache`                  | It said p99 improved "only because the database … answers its remaining queries faster". The dominant cause is percentile remapping: at a 96% hit rate, solving `0.96 + 0.04x = 0.99` gives `x = 0.75`, so the overall p99 is the *75th* percentile of the misses rather than the 99th of everything. The lesson now derives that. |
| "A database server's connection limit is often around a hundred" | True of PostgreSQL (100), roughly of MySQL (151), false of SQL Server (32,767) and of managed services that scale the limit with instance size. The lesson and the quiz now name PostgreSQL and say defaults vary. |
| "Completed throughput falls past capacity", under a heading reading "Why it is **always** this shape" | Scoped. A service that sheds load plateaus instead of collapsing; the lesson now says so and the heading reads "usually". |
| The queueing rule of thumb                         | The `u / (1 - u)` figures are exact for one server. Several servers sharing a queue degrade far more gently — sixteen at 99% busy wait about six times the service time, not ninety-nine — so the lesson now says that before drawing its conclusion. |
| Availability arithmetic                            | `0.999^6 = 99.4%` is exact, but nothing near it mentioned independence. It now does, and in the right direction: correlated failures overlap, so a real path is usually a little *more* available than the multiplication says. |
| Dashed versus solid `Region`, and the word "physically" | The gloss contradicted both the primitive (whose doc puts a tenant on the solid side) and the lesson's own video (where "your network" is solid). Rewritten around how hard the edge is rather than whether it physically exists. |
| Envoy ring hash "keeps a given user pinned to a given backend across deploys" | A rolling deploy replaces every backend, so this overstated it and contradicted the lesson's own point. Now: when the backend set changes, most users keep the backend they had. |
| "A single failure domain **cannot** hold every replica" | Absolute, and Cassandra's `NetworkTopologyStrategy` contradicts it — rack repeats are permitted once racks run short. Now scoped to when there are fewer domains than replicas. |

## Still open — a human should decide

1. **A rejecting firewall fails fast.** The lesson teaches fast refusal versus
   timeout as the way to tell "nothing listening" from "nothing answering". A
   firewall set to `reject` rather than `drop` answers immediately, so it lands
   in the fast bucket. Both reviewers agreed the underlying fact is right and
   disagreed about whether it misleads at foundations level: the refused case
   returns `ECONNREFUSED` and the rejected case `EHOSTUNREACH`, so a learner
   following the lesson does not reach the wrong fix, only an incomplete story.
   Left as written; worth a sentence if someone disagrees.

2. **`fsync` as a comparison, not a figure.** The comparative claim is safe —
   measured on this container the gap was between 63× and 148× depending on who
   ran the benchmark, and a 7200 rpm platter is roughly 2,500×. The two reviewers
   could not reproduce each other's numbers to better than a factor of four,
   which is itself the argument for quoting no figure. A reviewer may want the
   mechanism half hedged as well.

3. **CIDR notation on screen but not in the prose.** `networks-and-addresses`
   describes the private ranges in words because CIDR is not introduced yet,
   while the composition shows `/8`, `/12` and `/16` unexplained. The ranges
   themselves are correct (RFC 1918). Either introduce the notation or drop it
   from the diagram.

4. **"A bare arrow means somebody is waiting."** This file previously said
   `Arrow.dashed` had no caller. Fourteen call sites exist. On review the lesson
   survives anyway: "bare" contrasts with the queue box, not with dashed, and
   thirteen of the fourteen dashed arrows carry a label or a danger mark, so
   usage does not contradict the sentence. But the course has a styling degree of
   freedom it has never decided. If dashed-for-async is ever adopted, this
   paragraph must change.

5. **"About 2,000 requests a second per instance."** Unverifiable as stated — it
   depends entirely on language, runtime and what the handler does. It is now
   covered by the illustrative-figures disclaimer rather than defended, but if
   the lesson should name the assumed workload, that is a content decision.

## Measured by code, not by opinion

Every quantitative claim in `consistent-hashing` is produced by
`packages/diagram-kit/src/lib/hash-ring.ts` and pinned in
`packages/diagram-kit/src/__tests__/hash-ring.test.ts`. The tests previously
asserted only the *direction* (`> 1.3`, `< 1.2`) while this file claimed the
figures themselves were checked; they now assert the figures:

| Claim in the lesson or narration                  | Asserted value |
| -------------------------------------------------- | ---------------- |
| Modulo 4 → 5 relocates ~80% of keys                | 80.1%          |
| The ring relocates ~1/N when the Nth node joins    | 1/N            |
| Four servers, one position each                    | 1.94×          |
| Five servers, one position each (what the video shows at 60s) | 2.42× |
| 128 positions per server                           | 1.08×          |

The 40 ms session rebuild and the 8,000 rebuilds/second ceiling in the staff
exercise remain invented scenario parameters, not measurements. They are
internally consistent and the exercise asks the learner to derive from them.

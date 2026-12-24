# b0-how-software-runs

Six foundations lessons, written to be the first thing anyone reads in the course. All six
carry no prior knowledge and each opens with a concrete failure the reader would otherwise
walk into.

## Shape of the module

Every lesson opens on a symptom rather than a definition, and the definition arrives as the
explanation of the symptom:

| Lesson                   | Opens on                                                             |
| ------------------------ | -------------------------------------------------------------------- |
| `what-is-a-server`       | "the server is down" — four different problems, four different fixes |
| `clients-and-requests`   | a payment call that timed out: do you retry?                         |
| `processes-and-threads`  | a service refusing connections at three per cent processor           |
| `what-a-database-does`   | `orders.json`, and the three things that break it                    |
| `what-the-cloud-is`      | three replicas in one availability zone, and an egress bill          |
| `networks-and-addresses` | works on `localhost`, refused from anywhere else                     |

The three "puzzle" lessons (`what-is-a-server`, `processes-and-threads`,
`networks-and-addresses`) all resolve their opening puzzle with the same diagnostic habit —
_how fast did it fail, and which layer said so_ — so the module teaches one transferable move
three times rather than three unrelated facts.

## Decisions local to this module

**Video length.** All six narrations run 89.5–101 s, near the top of the 45–120 s band. These
are the first videos a learner sees and each covers four or five scope points; a 60 s cut would
have meant dropping a scene rather than tightening one.

**`connection pool` is defined by b2, not here.** `processes-and-threads` uses the term and
`pnpm validate` caught a conflicting definition against `b2-first-system.yaml`
(`add-a-database`). b2 owns the concept as a lesson topic, so this module's fragment defers to
it and the lesson links through the merged glossary. Noted because the same shape of collision
will recur as later modules land.

**Glossary terms deliberately _not_ claimed.** `idempotent`, `timeout`, `transaction`, `index`,
`write-ahead log`, `region` and `noisy neighbour` are all used in the prose here but left
undefined, because each is the subject of a later lesson (m4 `idempotency`, m5
`retries-and-timeouts`, m2 `transactions-and-isolation` and `indexes`, m6 `multi-region`, m8
`multi-tenancy`). Each is explained inline instead. **Risk to watch:** `availability zone`,
`managed service`, `egress` and `elasticity` _are_ claimed here, and m6/m8 may want them. If a
later worker hits a conflict, this fragment should give way — b0 uses them, those modules teach
them.

**Forward links.** Each lesson's `go_deeper` points at the lesson that genuinely deepens it,
which for a foundations module mostly means forward into m0/m1/m2/m4/m5/m6. `pnpm validate`
reports those as advisory "planned but not written yet" until the owning module lands; that is
expected and resolves itself. Note that `apps/web/lib/panels.ts` hides go-deeper panels from
foundations-track learners on foundations-layer lessons, so these links are for core and staff
readers browsing back, which is exactly who wants them.

**Composition layout.** Scenes are laid out against `CONTENT` / `stackTop` from
`packages/animations/src/lib/constants.ts` and every scene was reviewed as a rendered still
(`pnpm stills <slug> --at ...`) rather than by reading coordinates. That pass found seven
defects no check would have caught: a status band whose examples column collided with its
verdict column, a dashed "acting as a client" outline drawn through a node caption, a loopback
curve crossing the label it looped under, an fsync path running through two node captions, an
index card overlapping the last table row, an annotation that read as a line of file content,
and three cards whose text touched both borders. Worth budgeting stills time into any module.

`RequestLifecycle` is embedded in `clients-and-requests` and was not modified.

## Flagged for review — all eight closed

Everything below was believed correct and phrased conservatively in the lesson. It was listed so
that "believed correct" was auditable. **All eight items have since been reviewed against sources
and closed**; see `CONTENT-REVIEW.md`, which records the verdict on each. Items 2, 4 and 8 are
worth reading there rather than here: the refusal-versus-timeout rule (2) turned out to need one
hedged word, because a firewall set to `reject` rather than `drop` returns `ECONNREFUSED` and so
fails exactly as fast as nothing listening; the fsync comparison (4) was confirmed and left alone;
and the private-range prefixes (8) are now introduced in the lesson prose. The text is kept rather
than deleted so the reasoning stays auditable.

### 1. `SO_REUSEPORT` described without naming it — `what-is-a-server`

The lesson says one listener owns an address-and-port pair by default, then adds that "servers
that run several worker processes can opt into sharing one port deliberately, using an
operating system option built for that purpose". That is `SO_REUSEPORT`, deliberately unnamed
at foundations level. Worth a check that the hedge ("by default", "has to be asked for") is
strong enough for a reader who later meets a platform where the behaviour differs.

### 2. Refusal-versus-timeout as a diagnostic — `what-is-a-server`, `networks-and-addresses`

Both lessons teach that a fast refusal usually means something was reachable with nothing
listening on that port, while a timeout means nothing answered at all. This is true of the
common case (TCP RST versus silent drop) and is hedged with "usually", but a firewall
configured to _reject_ rather than drop also fails fast, and some middleboxes synthesise
responses. The lesson states the heuristic as "not a proof, but it splits four possibilities
into two". A reviewer should confirm that framing is fair.

### 3. Thread cost stated without numbers — `processes-and-threads`

"Each reserves memory for its own stack, and every switch between them costs the operating
system a little time and throws away some of the processor's cached state." Deliberately
unquantified: default stack reservation and context-switch cost vary by platform, and the
common "8 MB per thread" figure is virtual address space rather than committed memory, which
would mislead at this level. If a reviewer wants a number, it needs a platform attached.

### 4. fsync cost stated as a comparison, not a figure — `what-a-database-does`

"Dramatically slower than a normal write, because it waits for physical hardware rather than
for memory." No milliseconds are quoted: the real figure spans orders of magnitude across
spinning disks, consumer SSDs and enterprise SSDs with power-loss-protected caches. The lesson
also says some devices' volatile write caches can undermine the guarantee only implicitly
("Durability is a dial, not a switch"). A reviewer may want that stated outright.

### 5. Group commit described generically — `what-a-database-does`

"Many also gather the commits that arrive in the same brief window and sync them together, so a
busy system pays for one sync across many writes." True of the major relational engines under
the name group commit; stated as "many" rather than "all" because the details and the
configuration knobs differ. Worth confirming it is fair as a general statement.

### 6. Cloud pricing and zone latency — `what-the-cloud-is`

Three claims are about commercial behaviour that changes, and all are hedged:

- "On the major providers, data arriving is generally free and data leaving is generally
  charged — and some traffic between zones in the same region is charged too." Broadly true of
  AWS, GCP and Azure at time of writing; free tiers, private-link paths and recent egress-waiver
  policies all complicate it. No provider is named and no price is quoted.
- "Zones in a region are close enough that talking between them is fast, typically a low
  single-digit number of milliseconds." A rule of thumb, not a measurement.
- "Regions are far apart, and talking between them costs tens to hundreds of milliseconds
  depending on the distance." Same.

### 7. The four-layer model — `networks-and-addresses`

The lesson teaches link / network / transport / application and mentions in a parenthetical
that a seven-layer OSI model also exists. That is the practical choice for system design, but
it is a choice; a reviewer who prefers OSI should know it was deliberate.

### 8. `172.16.` to `172.31.` written out rather than as a prefix — `networks-and-addresses`

Private ranges are given in prose as "anything starting `10.`, the block from `172.16.` to
`172.31.`, and anything starting `192.168.`" because CIDR notation has not been introduced at
this point in the course. The composition shows `10.0.0.0/8`, `172.16.0.0/12`,
`192.168.0.0/16` on screen without explaining the suffix. Deliberate — the numbers are
recognisable in that form and the lesson does not depend on parsing them — but worth a second
opinion.

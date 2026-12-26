# m2-storage-fundamentals

Eight lessons. `consistent-hashing` was built as the Phase 2 reference lesson and was not
touched by this worker; the other seven were written here, along with five widgets.

## Shape of the module

The module is a chain, and each lesson exists because the previous one ran out of road:

| Lesson                       | Starts from                                         |
| ---------------------------- | --------------------------------------------------- |
| `database-families`          | four stores, one access pattern, which one          |
| `indexes`                    | the second copy you pay for on every write          |
| `replication`                | reads scaled; writes did not                        |
| `sharding`                   | one machine still takes every write                 |
| `consistent-hashing`         | adding a shard re-keys nearly everything            |
| `transactions-and-isolation` | two requests, one invariant, both commit            |
| `rebalancing-at-scale`       | the ring says which keys move, not how to move them |
| `bloom-filters`              | seven file lookups to answer "no"                   |

Each lesson closes on a question rather than a summary, and the closing scene of every video
is that question on its own. That is deliberate and it is the reason every one of these
lessons has a thin final frame in `pnpm coverage` — same as the reference lesson.

`sharding` and `rebalancing-at-scale` existing clears the two link warnings that
`consistent-hashing` was carrying: it now validates clean.

## Decisions local to this module

**Glossary terms deliberately not claimed.** `leader` and `follower` are almost certainly
wanted by m5 `consensus-raft`, so `replication` defines **leader-based replication** instead
and uses the bare words only in prose. `split brain` is left to m5 `leases-and-split-brain`
and is explained inline where it comes up. `backfill` and `dual write` are left to s1
`dual-writes-and-backfills`; `rebalancing-at-scale` claims **shadow read**, **cutover**,
**reconciliation** and **logical partition** instead, which are the terms that lesson actually
turns on. `failover` _is_ claimed here — see the flags below.

**`Region` uppercases its own label.** The primitive renders `label` through `toUpperCase()`,
which collides with the type rule against tracked-out capitals. Primitives are frozen for
module workers, so `sharding` passes no `label` to `Region` and draws the name itself in
sentence case. Worth fixing centrally in Phase 4, since every module that groups nodes will
hit it.

**Widget numbers are illustrative.** Every figure inside the five widgets (commit latencies,
shard shares, false-positive rates, bits per key) is stated as illustrative in the widget's
own caption. The one exception is the Bloom filter sizing in `bloom-filters`, which is a real
result and is derived in the lesson text: ten bits per key for one per cent, and roughly five
further bits per key for each additional order of magnitude.

**Compact is the common case.** On a lesson page the widget column renders at about 525 px, so
every widget is seen in its `compactRatio` layout, not its wide one. All five were checked by
screenshotting the `[data-widget]` element from the built app, and four of them had real
defects only visible there — captions overflowing the stage, a column header pair colliding, a
legend row sitting on a matrix row, and arrows leaving a node's centre instead of its edge.
Measuring the wide layout would have caught none of it.

**Lane lines behind step boxes.** Both the isolation trace in the widget and the rota scene in
`transactions-and-isolation` draw a translucent tint over a vertical time line; the line shows
through. Both now draw an opaque rect first. Noted because it will recur anywhere a tinted box
sits on a rule.

## Checks run

- `pnpm validate --slug <slug>` — all seven PASS. Remaining warnings are only unwritten
  `go_deeper` targets owned by other modules (`analytical-storage`, `quorums`, `sagas`,
  `zero-downtime-migrations`, `design-key-value-store`) and un-rendered video.
- `pnpm coverage` for all seven — median 80–90% of the content area, thin only on the closing
  card of each.
- `pnpm stills` and visual review at 4–6 frames per lesson, including early in each scene.
  Nine composition defects were found and fixed this way, none of which validation can see:
  arrows terminating in empty space, labels colliding with a focus ring, a rotated label at
  the frame edge, two matrix header rows overlapping their first data row, two overlay texts
  drawn on top of the labels they were meant to replace, and a caption crossed by its own
  arrows.
- `pnpm shots` plus per-widget element screenshots from the built app, light and dark.
- `tsc --noEmit` and `eslint` clean in `packages/animations` and `packages/diagram-kit` for
  every file this module owns.

## Flagged for review

- **`failover` is claimed as a glossary term here.** m6 `multi-region` may want it for regional
  failover, which is a different operation with the same name. If it does, the definition here
  should be narrowed to database failover and m6 should get a separate term.
- **Repeatable read is marked "engine" for phantom reads and lost updates**, in both the
  widget and the video. That is accurate — PostgreSQL's snapshot-based repeatable read
  prevents both, MySQL's InnoDB prevents phantoms through next-key locks in most but not all
  cases, and the SQL standard permits both — but it is the one cell in the matrix that a
  reviewer with a single database in mind may read as wrong.
- **"Each additional five bits per key divides the false-positive rate by ten"** in
  `bloom-filters` is rounded from 4.8 at the optimal number of hash functions. The lesson says
  "about ten bits" and "about 0.1%" throughout; a reviewer who checks the arithmetic will get
  9.6 and 14.4.
- **The 26% figure in `sharding` quiz question 4** (chance that at least one of thirty
  independent draws lands in its slowest one per cent) assumes independence between shards,
  which real fleets violate — correlated slowdowns make it worse, not better. The explanation
  says "about" and the direction of the error is conservative.
- **`transactions-and-isolation` asserts that Postgres, Oracle and SQL Server default to read
  committed and MySQL InnoDB to repeatable read.** True at the time of writing and stable for
  many years, but it is the kind of claim that dates.

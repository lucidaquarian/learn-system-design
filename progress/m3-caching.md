# m3-caching — worker notes

Six lessons, three widgets. All six have a script, narration, composition, quiz,
and (every lesson is on the staff track) an exercise.

| Lesson             | Words | Video   | Widget               | Coverage median |
| ------------------ | ----- | ------- | -------------------- | --------------- |
| why-cache          | 1,098 | 88.2 s  | —                    | 80%             |
| cache-strategies   | 960   | 98.7 s  | CacheStrategyCompare | 73%             |
| eviction-policies  | 1,112 | 92.2 s  | EvictionSimulator    | 85%             |
| cache-invalidation | 1,022 | 94.7 s  | —                    | 78%             |
| cache-stampedes    | 1,017 | 90.7 s  | CacheStampede        | 70%             |
| cache-tiers        | 1,332 | 100.2 s | —                    | 83%             |

Every "thin" frame reported by `pnpm coverage` is in a closing card, which
D-029 sanctions. No content scene is thin.

## Widgets

All three are deterministic simulations with the arithmetic exported as pure
functions, so the page and the video agree about every number rather than two
drawings agreeing by eye.

- **CacheStrategyCompare** — five strategies (cache-aside, read-through,
  write-through, write-back, write-around), each traced step by step on a read
  and on a write, with what it costs you and what it fits.
- **EvictionSimulator** — LRU, LFU, FIFO and random over a four-slot cache and
  two request streams. The scan stream is built so the policies actually
  disagree: LRU 44% against LFU 56%, which is the scan-resistance point made as
  a measurement rather than an assertion. The hot stream has LRU 53% / LFU 56% /
  FIFO 39% / random 42%.
- **CacheStampede** — eight hot keys at 50 requests a second, a 10-second
  expiry and a 500 ms origin, under five mitigations. The readouts carry the
  lesson: coalescing takes origin fetches from 400 to 16 and leaves _requests
  that waited_ at 400, which is the distinction people get wrong. Refresh-ahead
  is the only mode where that number is 0.

The chart's vertical scale is fixed to the unmitigated peak in every mode. A
per-mode scale would rescale a flat chart back to full height and say the
opposite of the truth.

## Judgement calls

- **why-cache opens on arithmetic, not on an anecdote.** `add-a-cache` (b2)
  already tells the story of adding one; repeating it would waste the lesson.
  This one establishes `c + (1-h)·o` against `o`, the break-even at `h > c/o`,
  and that hit rate is a property of the workload rather than of the cache.
- **`cache-invalidation` does not claim the delete-after-write race can be
  closed.** It shows the race, gives the orderings that shrink it, and keeps the
  expiry as the backstop. Delayed double delete, CAS and change-data-capture are
  named as narrowing it further, not as closing it.
- **`negative caching` was moved from `cache-invalidation` to
  `cache-stampedes`**, where it belongs: a key that does not exist is a stampede
  the hit rate cannot show you.
- **`cache-tiers` makes the composition of expiries the centre of the lesson.**
  The worst case being closer to the sum than to the maximum is the one thing
  about multi-tier caching that reliably surprises people, so it gets its own
  scene with the arithmetic drawn out (computed at t=0, served at t=880).
- **The m3 glossary fragment does not redefine `cache-aside`, `hit rate` or
  `stale read`**, which `b2-first-system.yaml` already owns.

## Flagged for review

Claims that are correct as stated but are shapes rather than measurements, or
that rest on a source worth a second opinion:

1. **why-cache** — the Zipf model `ln(k)/ln(n)` giving "the top 1% of a million
   keys ≈ 67% of requests" is offered as the shape of real traffic, not as a
   measurement of any particular system. The exponent is assumed to be 1.
2. **why-cache** — "memory costs substantially more per byte than disk" is
   deliberately unquantified; any ratio would date.
3. **eviction-policies** — Redis samples five keys by default
   (`maxmemory-samples 5`). Worth confirming against a current release.
4. **eviction-policies** — admission control is attributed to W-TinyLFU and
   Caffeine. The mechanism is right; the attribution is from memory.
5. **eviction-policies** — the simulator's LFU has no counter decay, which is
   the textbook policy and not what production systems ship. The lesson says so.
6. **cache-invalidation** — the Phil Karlton quotation is attributed with the
   hedge it deserves; the attribution is secondhand in every source.
7. **cache-stampedes** — "a fleet of 50 instances each doing its own coalescing
   makes 50 origin requests" assumes per-process coalescing with no shared lock,
   which is the common default rather than a universal truth.
8. **cache-tiers** — the age arithmetic (290 + 600) assumes the outer tier
   revalidates against the next tier in and accepts its copy as fresh. That is
   standard HTTP cache behaviour but configurable at every CDN.

## Not mine, seen in passing

- `packages/animations/src/compositions/dns/index.tsx:156` — `error TS2532:
Object is possibly 'undefined'` under `tsc -p packages/animations`. m1's file;
  left alone.
- `packages/content/lessons/vertical-vs-horizontal.mdx:16` — the `summary:`
  value is unquoted and contains a colon, so YAML parsing of the whole lessons
  directory fails and `pnpm validate` cannot reach any lesson's checks. m0's
  file; left alone. The same mistake bit `why-cache` early on, and the fix is to
  wrap the summary in double quotes.
- A glossary conflict on "round trip time" between `m0-foundations-of-scale.yaml`
  and `m1-networking-and-delivery.yaml` appeared and was gone an hour later.

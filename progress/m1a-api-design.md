# m1a-api-design

Four core lessons, all on `core` and `staff`. The module sits after
`m1-networking-and-delivery` and before storage, so it can assume HTTP, proxies
and gateways and cannot assume databases, queues or retries as subjects in their
own right.

## Shape of the module

One argument runs through all four lessons: **an API is a promise to callers you
cannot deploy alongside**, and every rule in the module is that asymmetry
applied to a different surface.

| Lesson                     | The asymmetry shows up as                                         |
| -------------------------- | ----------------------------------------------------------------- |
| `api-styles`               | choosing a style by who calls it rather than by taste             |
| `api-design-principles`    | errors, retry safety, and what you may change next year           |
| `pagination-and-filtering` | the caller sets the parameters; your data sets the cost           |
| `webhooks-and-callbacks`   | the inversion completed — you are now the client of 9,000 servers |

Each lesson closes on a question rather than a summary, and the closing video
scene is that question. `api-styles` hands "who is the caller, and what can they
not change?" to `api-design-principles`; `pagination-and-filtering` hands the
cursor-based change feed to `webhooks-and-callbacks`, which uses it as the
answer to "how do I know I missed nothing".

## Decisions local to this module

**The retry/idempotency story is told twice, deliberately.**
`api-design-principles` teaches the idempotency key from the sender's side (a
double charge after a timeout); `webhooks-and-callbacks` teaches the same
mechanism from the receiver's side (at-least-once delivery and a stable event
id). They are the same idea at two ends of one wire and the second lesson says
so, rather than pretending it is new. m4's `idempotency` and
`delivery-guarantees` own the general treatment; this module stays on the
API-surface instance of it.

**`DeliveryGuarantees` is written compact-first.** A lesson column is about
520px wide, so `WidgetFrame` puts the widget in its compact layout on an
ordinary desktop page, not only on a phone — the wide layout is effectively only
used in presentation mode. The first version's one-line rule text ran straight
off the stage at that width. Both layouts now carry a character ceiling in a
comment, and the rule strings are pre-split because SVG does not wrap.

The widget runs one fixed scenario (message 3 applied with its acknowledgement
lost, message 5 never delivered) across all three guarantees, so the three are
compared on the same events rather than on three different stories. m4's
`delivery-guarantees` lesson reuses it; nothing in it is webhook-specific.

**Scene structure.** Three of the four compositions have one long scene that
carries a diagram through several beats — the retry ladder in
`api-design-principles` (37.6 s), the offset-versus-keyset table in
`pagination-and-filtering` (38.1 s), and the retry ladder in
`webhooks-and-callbacks` (27 s). In each the "after" state is drawn onto the
"before" picture rather than cut to, per D-028.

**Numbers in the videos are beat-aware.** Two scenes carried a readout that
stated the end of the story from the first frame ("2 charges for 1 intent"
before the retry had happened). Both now say what is true at the current beat.
Composing at frame 0 means the _picture_ is complete, not that a counter should
report a measurement nobody has taken yet — the same distinction D-029 records
for `watch-it-fall-over`'s `0 /s`.

## Glossary

Claimed: `over-fetching`, `under-fetching`, `resolver`, `offset pagination`,
`keyset pagination`, `page token`, `unbounded query`, `error envelope`,
`webhook`, `webhook signature`.

Deliberately **not** claimed, because a later module owns each as a lesson
topic and a conflicting definition fails validation: `idempotency key` and
at-least-once delivery (m4 `idempotency`, `delivery-guarantees`),
`rate limiting` (m6), `replay attack` and `HMAC` (m8). Each is explained inline
where it is used.

## Coverage

Measured with `pnpm coverage` after the compositions were revised:

| Lesson                     | Median frame reach | Thin frames       |
| -------------------------- | ------------------ | ----------------- |
| `api-styles`               | 75%                | closing card only |
| `api-design-principles`    | 83%                | closing card only |
| `pagination-and-filtering` | 80%                | closing card only |
| `webhooks-and-callbacks`   | 75%                | closing card only |

`pagination-and-filtering` first measured 53%: the table scene drew a 76px bar
in a 544px content area and left two-thirds of the frame dark. The bar was
doubled in height and a cost-per-page chart added underneath — which the scene
needed anyway, because "cost is linear in the offset" was a sentence in the
narration with no picture behind it.

## Things a later module should know

- `pagination-and-filtering` introduces the cursor-based change feed in full,
  including what the token encodes. m4's `change-data-capture` and any sync-API
  material can assume it.
- `webhooks-and-callbacks` explains at-least-once, duplicate suppression by
  event id, and per-subject version numbers, but only as far as a webhook sender
  needs. m4 owns the general treatment and should expect the shape to be
  familiar.
- `api-design-principles` states the additive-only compatibility rule and the
  deprecation sequence (ship beside, measure, announce, remove). Any lesson on
  schema evolution or service versioning can build on it rather than restate it.
- `api-styles` embeds `HttpVersionCompare`, which m1 owns. It was still a
  catalog stub when this module was built; the lesson's prose does not depend on
  the widget's contents beyond "gRPC runs over HTTP/2 and uses one connection
  with many streams".

## Flagged for review

**"Page 1 returns in 4 ms, page 500 in 90 ms, page 15,000 times out."** In
`pagination-and-filtering` and repeated in the video's readouts. The _shape_ is
right and is the point — cost linear in the offset — but the specific
milliseconds are invented for a plausible table and are not measured. Nothing in
the lesson depends on them beyond their ratio.

**"Four hundred thousand orders" and "about 2% of endpoints are unreachable at
any moment"** (the webhooks exercise) are likewise constructed figures. The 2%
is in the right region for a large consumer webhook fleet but I have no source
for it and it is presented as a fact about one beta rather than an industry
figure, which is how it should stay.

**"A typical schedule doubles from seconds to hours and gives up after a day or
two."** Common practice and consistent with several public webhook APIs, but
stated generally; it is hedged with "typical" for that reason.

**The claim that a 500 for a validation failure causes retries.** True of
default retry policies in the common HTTP client libraries and of most
hand-rolled ones, and the lesson's argument only needs "clients treat 5xx as
retryable", which is the documented convention. A client that retries nothing
is unaffected, and the lesson does not say otherwise.

**"96% / 1.08x"-style precision is avoided throughout.** Where a figure would
have needed measuring, the lesson gives a ratio or a bound instead — for
example "roughly 20,000 times the work of the first" is arithmetic from the
offsets rather than a benchmark.

## Prompt

A payments platform publishes a public REST API used by 2,300 integrations:
merchant back offices, e-commerce plugins, accounting tools, and a handful of
large partners with bespoke code. There is one version, `/v1`, four years old.
Three changes are wanted in the next two quarters.

1. `amount` is a float and must become an integer number of minor units.
2. The `status` enum gains `disputed`, which today is reported as `failed`.
3. `customer.name` is being split into `given_name` and `family_name`, and the
   combined field should eventually go.

Today the platform logs request counts per route, retained for 14 days, with no
caller identity on the record.

Design the evolution. For each change say whether it breaks callers and why,
how you would ship it, and what you would have to be able to measure first.
Then say what versioning strategy the platform should adopt for the next four
years, and what it costs.

## Rubric

### 1. Classifying the three changes

- **0** — Treats all three the same, or classifies by schema shape alone.
- **1** — Identifies the float-to-integer change as breaking and is vague about the other two.
- **2** — Applies the behavioural test to each: the `amount` change breaks every caller; the new enum value breaks callers that do not tolerate unknown values; adding two name fields is additive and removing the combined one is not.
- **3** — Also identifies that reporting a dispute as `disputed` rather than `failed` is a change of meaning for an existing value — correct for new callers, silently wrong for any caller that treats `failed` as final — and treats that as the most dangerous of the three despite being the smallest diff.

### 2. Shipping each change

- **0** — One new major version for all three, or breaking changes shipped in place.
- **1** — Proposes a version bump without saying what callers do during the transition.
- **2** — Uses expand and contract where it applies: `amount_minor` alongside `amount`, both names alongside the combined one, with readers moved before anything is removed.
- **3** — Also handles the two changes expand and contract cannot absorb — the enum value needs a published tolerance rule and a lead time, the meaning change needs an explicit opt-in so no existing caller's interpretation silently changes — and says which changes justify a version boundary rather than a field-level transition.

### 3. The strategy for the next four years

- **0** — No recommendation, or "use semantic versioning".
- **1** — Picks URL, header or no versioning on preference, without stating the cost.
- **2** — Recommends one approach and names who pays: whole-API path versions make every change a full migration; header or dated versions allow per-endpoint movement but are invisible in logs and caches; compatible-only change asks the most discipline of the publisher and nothing of the caller.
- **3** — Also argues from this specific caller population — 2,300 integrations, most of which cannot be contacted or deployed — toward the granularity that suits it, and says what the platform must stop doing (taking fields back casually) for that choice to hold.

### 4. Implementation while two versions are live

- **0** — Branches on the version wherever it is convenient.
- **1** — Separates version handling without saying where the boundary is.
- **2** — Keeps one internal model with translation at the edge — upconvert requests, downconvert responses — so the core carries no version logic, and states that dropping a version means deleting its pair of translations.
- **3** — Also names the ongoing cost per live version (one more pair of translations, one more set of contract tests, one more row in every matrix) and sets a cap on the number of live versions with a stated basis.

### 5. Measurement, and what to fix first

- **0** — Proceeds on the data available.
- **1** — Notices the 14-day retention is short without saying what window is needed.
- **2** — Identifies that the current telemetry cannot support any of this — no caller identity, no per-field usage, a window far shorter than the slowest legitimate caller — and specifies what to add before announcing anything: authenticated identity per request, usage per route per version, and a retention window of at least a quarter.
- **3** — Also addresses the limit that telemetry cannot cross — response-field usage is unobservable — and proposes something that makes it observable, such as field masks or a sparse-fieldset parameter, while naming the callers whose behaviour will never appear in any data at all.

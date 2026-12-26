## Prompt

A university consortium runs a lecture-capture platform for 140 institutions.
Every teaching room records automatically: 46,000 hours of video a week, in
term time, arriving in a four-hour window each weekday evening as rooms finish
and upload. Viewing is 2.1 million hours a week and is extremely concentrated —
60% of all views happen in the 48 hours before an assessment deadline, and 85%
of views are of fewer than 4% of the recordings.

Three constraints make this different from a consumer service.

1. Budget is fixed annually and bandwidth is billed by a national research
   network at a flat rate up to a committed capacity, then steeply above it.
2. A recording must be available within 30 minutes of a lecture ending, with
   captions, because some students rely on them to follow the material.
3. Recordings must be retained for seven years, and most will never be watched
   again after their first term.

Design the platform. Derive the figures, state assumptions, and be explicit
about which rungs of the ladder exist and why.

## Rubric

### 1. Sizing all three systems

- **0** — No arithmetic.
- **1** — Converts hours to bytes with a single assumed bitrate.
- **2** — Chooses a ladder suited to lecture content, derives storage per source hour from it, derives the weekly and seven-year storage totals, and separately derives peak egress from the pre-deadline viewing concentration rather than from the weekly average.
- **3** — Also derives the transcode throughput needed to clear a four-hour upload window inside the 30-minute availability target, and shows that the result is a worker-count figure rather than an assertion that it will be fine.

### 2. The ladder, chosen rather than copied

- **0** — Uses a consumer streaming ladder unchanged.
- **1** — Drops the top rung with no reasoning.
- **2** — Argues the ladder from the content: slides and a talking head need far less bitrate than sport or film, so fewer and lower rungs are defensible — and quantifies what each removed rung saves in storage and egress.
- **3** — Also notes what the choice costs and for whom (a student reading equations on a phone, a whiteboard shot), and proposes a way to detect that the ladder is wrong for some content rather than assuming it is right.

### 3. The committed-capacity cliff

- **0** — Ignores the billing structure.
- **1** — Suggests buying more capacity.
- **2** — Treats staying under the committed rate as a design constraint: caches close to each institution, pre-places the small set of recordings that will be in demand before a deadline, and derives the hit ratio needed to keep peak egress under the committed capacity.
- **3** — Also says what happens when the cliff is hit anyway — what degrades, in what order, and who decides — and gives the leading indicator that would show it coming hours ahead rather than at the invoice.

### 4. The 30-minute availability target with captions

- **0** — No pipeline design.
- **1** — A single transcode job per recording.
- **2** — Chunked parallel transcoding with per-segment jobs, a priority scheme that makes a watchable rendition available first, captions produced on their own path so a slow captioning step does not delay video, and a stated behaviour when captions are late.
- **3** — Also handles the evening surge explicitly: the queue's shape when 46,000 hours a week arrive in a few windows, how capacity is scheduled against a predictable load rather than autoscaled reactively, and what is dropped or deferred if the window overruns.

### 5. Seven-year retention against a decaying view curve

- **0** — Keeps everything in one storage class forever.
- **1** — Mentions cold storage without a policy.
- **2** — Gives a lifecycle policy with stated thresholds: originals to cold storage, derived renditions deleted after a period since they can be regenerated, and the retrieval latency that the cold class implies for an old recording.
- **3** — Also keeps the distinction between what must be retained (the original, as a record) and what merely exists for convenience, and states the recovery path and its cost when a seven-year-old recording is requested.

## Prompt

A photo-sharing service is falling over every evening between 19:00 and 22:00.
The architecture:

- A mobile app uploads photos to an **upload API** (40 instances, 200 request
  threads each). The app's HTTP timeout is 20 seconds and it retries twice.
- The upload API writes the file to object storage, then publishes a
  `photo.uploaded` message to an **in-memory queue inside the same process**,
  which has no capacity limit, and returns 200 to the app.
- A background thread pool in that process drains the queue: it generates three
  thumbnail sizes and runs a moderation classifier. It manages about 9 photos a
  second per instance.
- Peak arrivals are 1,100 photos a second across the fleet. Off-peak is 180.
- During the evening, instances are OOM-killed roughly every 25 minutes.
  Thumbnails for photos uploaded at 19:30 appear at around 21:00. Users report
  that uploads "sometimes work twice".

Diagnose the system and design the flow control. Say what you would bound, what
you would shed and in what order, what the app should be told, and what you
would alert on.

State your assumptions before you design. If you need a number the prompt does
not give you, derive it and show the derivation.

## Rubric

### 1. The arithmetic of the gap

- **0** — Treats the OOM as a memory-sizing problem.
- **1** — Notices the producer outruns the consumer without quantifying it.
- **2** — Computes both sides: 40 × 9 = 360 photos a second of processing against 1,100 arriving, so roughly 740 a second accumulate at peak, and shows that off-peak at 180 the fleet has ample headroom — so this is a standing gap for three hours, not a burst.
- **3** — Also derives the consequences from the same numbers: the time to OOM given a stated per-message memory footprint, and the backlog age that explains thumbnails appearing 90 minutes late.

### 2. Bounding the buffer, and what blocking would cost here

- **0** — Proposes a bigger buffer or more memory.
- **1** — Proposes a bounded queue without saying what happens when it is full.
- **2** — Bounds the queue and recognises that blocking is the wrong overflow policy here, because the producer is an HTTP request thread and blocking it exhausts the 200-thread pool, turning a backlog into refused connections.
- **3** — Also sizes the bound from the latency the product can accept rather than from available memory — depth divided by 9 a second is the wait being promised — and states what that depth is.

### 3. Moving the work out of the request process

- **0** — Leaves the in-process queue in place.
- **1** — Suggests an external broker without connecting it to the failures observed.
- **2** — Moves the backlog to a durable broker so that an OOM no longer destroys queued work, and notes that this is also what explains "uploads sometimes work twice": an instance dying with its queue loses the thumbnail job, the app's retry re-uploads, and nothing deduplicated it.
- **3** — Also makes the consumer safe to repeat using a deterministic key derived from the photo, so retries and redeliveries converge rather than producing duplicate thumbnails and duplicate moderation calls.

### 4. Shedding at the uncontrolled boundary

- **0** — Relies on backpressure reaching the mobile app.
- **1** — Mentions returning an error without specifying it.
- **2** — States that the app will not wait — its 20-second timeout plus two retries turns one upload into three — and specifies an immediate 503 or 429 with a Retry-After, returned well inside that timeout.
- **3** — Also orders what is shed: never the health checks, moderation and thumbnails deferred before the upload itself is refused, and argues for degrading the feature (upload accepted, thumbnails later) ahead of refusing the upload.

### 5. Measurement and verification

- **0** — No metrics, or only memory.
- **1** — Alerts on queue depth alone.
- **2** — Names the three signals and what each answers: depth as the leading indicator, arrival minus drain as the burst-or-trend test, and the age of the oldest item as the staleness of the work being done.
- **3** — Also gives target values and a rollback condition — the depth at which shedding begins, the backlog age that should hold at peak, and what reading would mean the change made things worse.

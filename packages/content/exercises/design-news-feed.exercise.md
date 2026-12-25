## Prompt

A video-sharing app has 140 million daily users. Each opens the app 7 times a
day and scrolls a feed of short videos. Creators post 9 million videos a day.
The follower distribution is severe: the median creator has 40 followers, the
99.9th percentile has 2.1 million, and the top 60 accounts each have more than
30 million.

The product has two feeds on the same screen, and they are not the same system:

- **Following** — only accounts the viewer follows, newest first.
- **For you** — ranked across the whole catalogue, where fewer than 15% of the
  videos shown come from accounts the viewer follows.

Two pressures. The ranking team wants to ship model changes daily and is
currently blocked by a 36-hour rebuild. And the platform has agreed that a
takedown decision must remove a video from every surface within 5 minutes.

Give the design. Derive the figures your argument needs, state your assumptions,
and say explicitly what you are not designing.

## Rubric

### 1. Numbers, and the fan-out multiplier

- **0** — No arithmetic.
- **1** — Converts daily figures to per-second rates and stops.
- **2** — Derives feed loads per second with a stated peak factor, posts per second, and the fan-out insert rate implied by the follower distribution — using the mean rather than the median, and saying why that matters here.
- **3** — Also computes what the top 60 accounts alone contribute, shows that they dominate the fan-out volume while being a vanishing fraction of accounts, and uses that to justify the threshold before proposing one.

### 2. Recognising that the two feeds are different problems

- **0** — One design for both feeds.
- **1** — Notes they differ without changing the mechanism.
- **2** — Argues that "Following" is a graph join that materialisation suits, while "For you" selects from the whole catalogue and so is a candidate-generation and ranking problem where per-user materialisation buys little — and designs each accordingly.
- **3** — Also identifies what they share — the candidate store, the tombstone filter, the per-user seen-set — and avoids building two of each.

### 3. The hybrid and its threshold

- **0** — A single fan-out policy.
- **1** — Proposes a hybrid with an arbitrary threshold.
- **2** — Derives the threshold from where write-side and read-side costs cross, adds hysteresis, and states that both paths must produce a correctly merged order on a common sort key.
- **3** — Also handles the transition: what happens to feeds already materialised when an account crosses the threshold in either direction, and whether a reader can observe a duplicate or a gap during the change.

### 4. Unblocking daily ranking changes

- **0** — Accepts the 36-hour rebuild, or proposes faster hardware.
- **1** — Suggests separating ranking from delivery without saying what is stored.
- **2** — Identifies that a score baked into the stored feed is what forces the rebuild, moves scoring to read time over a candidate set, keeps the stored list in a stable cheap order, and states the read-path cost that moves.
- **3** — Also names what ranking at read time costs under the latency budget — candidate count, feature fetch, model latency — and gives the degradation path when the ranker is slow or unavailable.

### 5. The 5-minute takedown

- **0** — Proposes deleting from every materialised feed.
- **1** — Proposes a tombstone without addressing caches or the second feed.
- **2** — Filters at read time against a tombstone set that is cheap to consult, bounds every cache that could serve a stale candidate — including the per-user feed page cache and any CDN copy of the media — and states the worst-case removal time the design actually achieves against the 5-minute commitment.
- **3** — Also separates removing the video from removing its effects — notifications already sent, a copy already downloaded, an embedding already in the candidate index — and says which of those the commitment does and does not cover.

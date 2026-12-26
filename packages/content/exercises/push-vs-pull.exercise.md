## Prompt

You are designing the activity feed for a professional network with 90 million
accounts.

- The median account follows 180 others and has 140 followers.
- The top 400 accounts have between 2 million and 31 million followers.
- 0.1% of accounts post more than 20 times a day; the median account posts twice
  a month.
- Feed reads: 140 million a day, concentrated between 07:00 and 09:00 local time.
- Posts: 9 million a day.
- The product requires that a user's own post appears in their own feed
  immediately, and that any post appears in followers' feeds within 60 seconds.
- Mobile clients are backgrounded most of the day. The product team also wants a
  live "new posts" indicator while the app is open.

Design the fan-out. Specify which accounts are handled by which strategy and
where the threshold sits, how a feed read is assembled, how the live indicator
is delivered, and how a fan-out outage is detected and repaired.

State your assumptions before you design. If you need a number the prompt does
not give you, derive it and show the derivation.

## Rubric

### 1. Deriving the strategy from the numbers

- **0** — Picks a strategy by preference or by naming a company that uses it.
- **1** — Picks a strategy and gestures at the ratio without computing it.
- **2** — Computes the read-to-write ratio (140 million reads against 9 million posts, roughly 15 reads per post) and the write amplification for the median account, and concludes that fan-out on write is right for the bulk of accounts, showing the arithmetic.
- **3** — Also computes the peak insert rate the morning concentration implies and states what that means for provisioning the distribution path separately from the post store.

### 2. The threshold, in both dimensions

- **0** — No threshold, or a single global strategy.
- **1** — Sets a follower threshold with no justification.
- **2** — Sets a threshold and justifies it from the distribution, and recognises that followers alone is insufficient: the 0.1% who post more than 20 times a day must be captured by a cost expressed as followers multiplied by posting rate.
- **3** — Also addresses churn across the threshold: a stable merge so posts do not appear, disappear and reappear as an account crosses it, and what happens to posts already distributed when an account is reclassified.

### 3. Assembling a read

- **0** — Does not describe the read path.
- **1** — Describes reading the pre-built timeline only.
- **2** — Merges the pre-built timeline with recent posts from the small set of followed heavy accounts, bounds the number of such accounts per user, and satisfies the self-post requirement by writing the author's own timeline synchronously.
- **3** — Also fits the 60-second requirement to the design: which part of the path is the slow one, what the p99 budget is for the merge, and what happens when a user follows an unusual number of heavy accounts.

### 4. The live indicator and the backgrounded client

- **0** — One delivery mechanism for everything.
- **1** — Proposes a push channel without addressing backgrounded clients.
- **2** — Separates the two: a push channel only while the app is in the foreground, carrying a thin "something changed" signal rather than content, with the client pulling the feed; and no held connection for backgrounded clients.
- **3** — Also sizes it — concurrent foreground sessions against 90 million accounts — and says what the client does when the channel drops, so a missed signal does not become a permanently stale feed.

### 5. Detecting and repairing drift

- **0** — Assumes the materialised timelines are always correct.
- **1** — Mentions a rebuild with no detection.
- **2** — Provides an idempotent, rate-limited backfill and a sampled comparison between materialised timelines and the same query computed from source, with an alarm on the discrepancy rate.
- **3** — Also states the rate limit and its derivation, what a one-hour fan-out outage costs in timelines to repair given the posting figures, and how the repair is prioritised so that active users are corrected first.

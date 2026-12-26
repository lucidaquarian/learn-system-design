## Prompt

A legal research company needs its own crawler. It indexes court filings,
regulator notices and law-firm commentary across 42 jurisdictions.

- The target corpus is 180 million documents on 90,000 hosts.
- 300 of those hosts — the court and regulator sites — hold 70% of the
  documents and publish new filings throughout the working day. Lawyers expect
  a new filing to be searchable within 15 minutes of publication.
- The remaining 89,700 hosts are commentary. Most publish a few times a month.
- Several court sites are known to be fragile: one of them went down in 2023
  when a competitor's crawler ran at four requests a second, and the company
  was publicly named.
- Documents are mostly PDFs averaging 900 KB. About 11% of the corpus is the
  same filing republished by several commentary sites.
- The crawler must run on a budget of 40 fetcher machines and 30 TB of storage.

The team's current proposal: one global priority queue, 16 threads per
machine, a two-second delay per host, and a nightly job that re-fetches
everything older than seven days.

Evaluate that proposal and give the design you would run. State your
assumptions before designing, and derive any number your argument depends on
that the prompt does not supply.

## Rubric

### 1. Assumptions and derived numbers

- **0** — No assumptions; no arithmetic.
- **1** — States assumptions but the design rests on numbers that are never derived.
- **2** — Derives the figures the argument needs: sustained fetch rate for the stated corpus and refresh goals, storage implied by 180M documents at 900 KB, and the fetch rate the 300 priority hosts alone require.
- **3** — Also shows that the two populations cannot share one schedule, by computing each one's required rate separately and showing that the sum exceeds what a uniform policy would allocate.

### 2. The frontier and the politeness conflict

- **0** — Accepts the single global priority queue without examining it.
- **1** — Notes that politeness is per host, without reworking the structure.
- **2** — Replaces the global queue with a two-tier frontier — priority on the way in, per-host release on a timer — and shows why the proposed design would starve the long tail while still hammering the courts.
- **3** — Also computes hosts-in-flight for the 15-minute freshness goal, states whether it is achievable at a polite rate, and if not, says what must change — negotiated access, a feed, a per-host exception with the site's consent — rather than quietly raising the rate.

### 3. Deduplication at this scale

- **0** — No dedup, or "use a hash set".
- **1** — Mentions URL dedup without sizing the structure or distinguishing it from content dedup.
- **2** — Separates URL identity from content identity, sizes the seen-set for the stated corpus, picks a structure with the memory figure shown, and states what the structure's error costs in this product.
- **3** — Also handles the 11% republication case specifically — exact and near-duplicate detection on PDF text, what is kept as canonical, and what the search product shows when several sources carry the same filing.

### 4. Freshness, traps and failure

- **0** — Keeps the nightly seven-day sweep unchanged.
- **1** — Proposes change-rate-driven scheduling in outline, with no bounds or signals.
- **2** — Drives the recrawl interval from observed change, with floor, ceiling and jitter, and names at least two trap shapes these sites would actually present — docket pagination, date-range query pages, session ids — and the budget that bounds them.
- **3** — Also addresses the fragile-host requirement as a first-class constraint: per-host concurrency of one, adaptive slowdown on elevated latency or error rate, and an explicit circuit that stops crawling a host that looks distressed, with the signal that trips it.

### 5. Operating it, and what you would measure

- **0** — An architecture diagram with no operational story.
- **1** — Mentions monitoring without saying what would be alerted on.
- **2** — Names the metrics that tell you the crawl is healthy — hosts in flight, fraction of fetches returning an unchanged hash, time from publication to indexed, per-host error rate — and says what each one failing would mean.
- **3** — Also states the thresholds and the response for each, including what gets turned off first when the crawler is over budget, and how the team would detect that it had been banned by a host rather than that the host was down.

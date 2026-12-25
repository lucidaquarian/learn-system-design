## Prompt

You own the web front end of a retail site. The product page loads an HTML
document, a 480 KB JavaScript bundle, a 90 KB stylesheet, 30 product images and
4 API calls. Assets are served from `static1.shop.example` and
`static2.shop.example`; the document and API come from `www.shop.example`. The
CDN in front of the static hosts negotiates HTTP/2 with browsers. The origin,
which serves the document and the API, is behind an older load balancer
speaking HTTP/1.1.

A proposal has landed: split the bundle into 40 modules so a change to one does
not invalidate the rest. A prototype is 12% faster on the office network and
reliably slower on a simulated 4G connection with 1.5% packet loss.

Half of your traffic is mobile, a quarter of it on networks where measured loss
exceeds 1%.

Decide what to do. Cover, in this order: why the prototype behaves differently
on the two networks, what you would change about how assets are served, what you
would do with the bundle-splitting proposal, and how you would decide whether
any of it worked.

State your assumptions before designing anything. If you need a number the
prompt does not give you, derive it and show the derivation.

## Rubric

### 1. Explaining the two results

- **0** — Attributes the difference to bandwidth, or treats it as noise.
- **1** — Identifies packet loss as relevant without connecting it to the protocol.
- **2** — Explains that HTTP/2 multiplexes 40 requests over one TCP connection, so a lost packet stalls all of them, while on a clean network the extra requests are nearly free.
- **3** — Also states why the office result is real rather than a measurement error — finer caching and parallel delivery genuinely help there — and frames the decision as a trade between two populations rather than one right answer.

### 2. How the assets are served

- **0** — No change to the serving setup.
- **1** — Notices the sharding but does not say what it costs.
- **2** — Collapses `static1` and `static2` onto one host because sharding costs connections and splits the header compression table under HTTP/2, and says what that saves.
- **3** — Also addresses the mismatch between the two legs: the origin's HTTP/1.1 load balancer, what it means for the document and API calls, and whether upgrading it or fronting it is the better move.

### 3. The bundle-splitting decision

- **0** — Accepts or rejects the proposal with no reasoning about the populations affected.
- **1** — Picks one network's result and optimises for it.
- **2** — Proposes a middle position — a small number of chunks rather than one or forty — and justifies the number against caching granularity and loss sensitivity.
- **3** — Also makes the decision measurable: states what evidence would move the chunk count either way, and notes that enabling HTTP/3 changes the answer because per-stream recovery removes the loss penalty.

### 4. Reasoning about round trips rather than requests

- **0** — Treats all optimisation as reducing bytes or request count.
- **1** — Mentions round trips without applying it to this page.
- **2** — Identifies the sequential chain on this page — document, then bundle, then API, then whatever the API names — and notes that no HTTP version shortens it.
- **3** — Proposes a concrete way to remove a step, such as inlining critical data into the document or issuing the API call from the document rather than from the bundle, and says what it costs in cacheability.

### 5. Deciding whether it worked

- **0** — Uses a single aggregate page-load number.
- **1** — Adds percentiles but no segmentation.
- **2** — Segments by connection quality and by protocol version negotiated, and measures a user-visible metric rather than a byte count.
- **3** — Also defines the decision in advance: which segment must improve, which must not regress, and by how much, with a stated rollback condition.

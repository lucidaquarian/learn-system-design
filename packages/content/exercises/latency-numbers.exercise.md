## Prompt

You are reviewing a design for a product catalogue page used by customers in
Europe, North America and Australia. The proposal is this.

The page renders 60 products. For each product it calls an inventory service
for stock, a pricing service for the customer's price, and a reviews service for
the average rating — three calls per product, made in parallel within a product
and sequentially across products. All three services and the application run in
one region, in Virginia. Each service has a mean response time of 4 ms and a p99
of 90 ms. The product rows themselves come from a database read that averages
12 ms. The team's target is a 300 ms server response time at p95, worldwide.

Review it. Your answer must do four things.

First, price the design as proposed, showing the arithmetic. Say which term
dominates and by how much.

Second, say what the fan-out does to the page's latency distribution — not its
mean — and justify the figure you give.

Third, state the floor imposed by distance for an Australian customer, derive
it rather than asserting it, and say what that means for the worldwide target.

Fourth, propose the change you would actually make, in the order you would make
it, and say which of your changes is worth the least.

Where the prompt does not give you a number, state the assumption and carry it
through.

## Rubric

### 1. Pricing the design as proposed

- **0** — Comments on the design without computing a latency figure.
- **1** — Adds the mean service times but misses the sequential-across-products structure, or treats 180 calls as if they were concurrent.
- **2** — Computes the serial cost correctly from the stated structure (60 products in sequence, three parallel calls each), states the dominant term, and compares the result against the 300 ms target.
- **3** — Also separates the time that is unavoidable given the structure from the time that is a property of the services, and quantifies what perfect service-side optimisation would and would not buy.

### 2. Fan-out and the latency distribution

- **0** — Reasons entirely from mean latency.
- **1** — Notes that p99 matters without connecting it to the number of calls.
- **2** — Computes the probability that a page meets at least one tail response from the per-call tail probability and the call count, and states explicitly that the page finishes when its slowest call does.
- **3** — Also states the independence assumption the arithmetic rests on and names a concrete reason it may not hold here (a shared dependency, a shared database, a garbage-collection pause correlated across calls).

### 3. The floor imposed by distance

- **0** — Does not consider geography.
- **1** — Asserts that Australia will be slow without deriving a figure.
- **2** — Derives the round-trip floor from a stated distance and a stated propagation speed in fibre, and concludes that the worldwide target cannot be met from one region however fast the services become.
- **3** — Also distinguishes the physical floor from the measured round trip, says which of the two engineering can move, and identifies which parts of the page could be served from near the user and which genuinely cannot.

### 4. The proposed change, in priority order

- **0** — Proposes optimisations with no ordering or expected saving.
- **1** — Proposes changes that are individually reasonable but does not say what each one is worth.
- **2** — Leads with reducing the number of calls (batching the per-product calls into one request per service, or one request for the page), attaches an expected saving to each change, and sequences them by saving per unit of work.
- **3** — Also names the change that is least worth doing and says why, and identifies what has to be true before a regional deployment or an edge cache is worth its operational cost.

### 5. Communication

- **0** — Unstructured; the reader cannot find the verdict.
- **1** — Follows the requested structure but mixes derivation with recommendation so neither is clear.
- **2** — Leads with the verdict and the single dominant number, keeps the arithmetic available but out of the way, and states assumptions where they were needed.
- **3** — Also writes it in a form the proposing engineer can act on without being defensive: what is right about the design, what the arithmetic rules out, and what decision is still open.

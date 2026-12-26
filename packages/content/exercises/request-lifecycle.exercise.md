## Prompt

A checkout page has a p50 of 1.4 seconds and a p99 of 6 seconds. The team has
been arguing about it for a week. One engineer wants to add a read replica,
another wants to put the whole page behind a CDN, and the engineering manager
has asked you to settle it.

Here is what is known. The page is served from one region. Users are worldwide.
Each page load makes one call to the session service, one to the cart service,
one to the pricing service — which itself calls a tax provider over the public
internet — and one to the inventory service, which queries the primary
database. The confirmation email, the analytics event and the loyalty-points
update all happen inside the request, before the response is sent. The front end
opens a new connection for the pricing call because it is on a different
hostname.

Write the analysis.

1. Enumerate every hop a single page load traverses, from the name lookup to
   bytes on the screen, and attach a plausible figure to each. Say where each
   figure comes from — a known physical constraint, a stated fact, or your own
   assumption.
2. Separate the hops that are on the critical path from those that are not, and
   give the critical path total.
3. Explain the gap between the p50 and the p99 in terms of the path, not in
   terms of a single slow component.
4. Rank your interventions by expected improvement over effort, and say for each
   one what it does **not** fix. Include the read replica and the CDN proposals
   in the ranking, even if neither finishes first.
5. Say what you would measure before changing anything, and what result would
   tell you your own analysis was wrong.

## Rubric

### 1. Enumerating the path

- **0** — Names a suspected culprit without listing the hops, or lists services without the network steps between them.
- **1** — Lists the application hops but omits name resolution, connection setup, or the return path.
- **2** — Produces the full ordered list including DNS, TCP, TLS, the load balancer, each service call, the database, and the response, with a figure beside each and its provenance stated.
- **3** — Also catches the detail planted in the brief: the pricing call is on a separate hostname, so it pays its own resolution and handshake, and the tax provider adds a public-internet round trip that none of the internal figures predict.

### 2. Critical path versus deferrable work

- **0** — Does not distinguish the two, or treats everything in the request as necessary.
- **1** — Identifies that some work could be asynchronous but does not compute the resulting critical path.
- **2** — Correctly places the email, the analytics event and the loyalty update off the critical path, gives a before and after total, and justifies each placement by whether the caller needs the result.
- **3** — Also addresses what moving them costs: the work can now fail after the user was told the request succeeded, so the answer names what retries it and what notices when it never happens.

### 3. Explaining the tail

- **0** — Attributes the p99 to one slow component with no reasoning, or confuses the tail with the mean.
- **1** — Observes that the p99 is worse without connecting it to the structure of the path.
- **2** — Explains that a page waits for its slowest hop, that several sequential calls each contribute a chance of landing in their own tail, and that the external tax provider is outside the team's control.
- **3** — Quantifies it — for example, showing what a per-call tail probability implies for a page that makes several calls — and distinguishes tail causes that are structural (fan-out, queueing, retries, cold connections) from those that are one component being slow.

### 4. Ranking the interventions

- **0** — Picks one of the two proposals without comparison, or proposes changes unconnected to the analysis.
- **1** — Ranks some options but without reasoning from the hop figures, or ignores one of the two proposals in the brief.
- **2** — Ranks at least four interventions by expected win against effort, reasons from the measured or assumed hop costs, and says for each what it leaves unfixed.
- **3** — Also evaluates both brief proposals honestly on their merits: that a read replica does nothing for a path dominated by setup and deferrable work, and that a CDN cannot cache a personalised, authenticated checkout page even though it would help the static assets around it.

### 5. Measurement and falsifiability

- **0** — Proposes changes with no measurement plan.
- **1** — Says the system should be measured without saying what or how.
- **2** — Names the instrumentation needed — per-hop timings, a distributed trace, time to first byte, connection reuse rate — and distinguishes measuring cold from warm requests.
- **3** — States in advance what observation would falsify the analysis, so the plan is testable rather than merely confident.

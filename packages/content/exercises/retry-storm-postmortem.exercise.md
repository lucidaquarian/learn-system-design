## Prompt

You run the platform team at a company whose mobile app talks to an API
gateway, which fans out to eleven internal services. The app's networking layer
retries any non-2xx response and any timeout three times, with exponential
backoff starting at one second and no jitter. The timeout is eight seconds.
There are 2.1 million daily active users and a peak of 14,000 requests a second
at the gateway.

Last Saturday the session service — on the path of every authenticated request
— had a 40-second partial outage caused by a failover of its database. The
gateway saw 14,000 requests a second become 46,000 within ninety seconds, and
stayed above 30,000 for eleven minutes after session had fully recovered. The
app showed a spinner for most users for fourteen minutes.

Write the response. Cover: what you would put on one dashboard panel so the
shape of this is readable in the first minute; what you would change so the
same 40-second outage cannot produce eleven minutes of aftermath; how a
mitigation reaches 2.1 million already-installed mobile clients during an
incident; what you would measure to know the change worked; and what you would
report to the business about what this cost and what the fix costs.

## Rubric

### 1. Diagnosing the amplification

- **0** — Treats the incident as a 40-second database failover and stops, or blames the session team.
- **1** — Identifies retries as the amplifier without quantifying them or explaining the eleven-minute tail.
- **2** — Works the arithmetic: three retries per request turns 14,000 into up to 56,000 offered, and the observed 46,000 is consistent with that. Explains the tail as a self-sustaining loop — the gateway's own overload keeps producing the timeouts that produce the retries — so the trigger's repair does not end it.
- **3** — Also identifies the missing jitter as why the load arrives in waves at one, two, four and eight seconds rather than spread, notes that an 8-second timeout means each failed attempt occupies a connection for 8 seconds before it is counted, and separates the amount of amplification caused by retrying timeouts from retrying explicit errors.

### 2. The dashboard panel

- **0** — Proposes a generic "add more monitoring", or lists metrics without saying what they are read against.
- **1** — Names useful metrics but leaves them on separate panels or without a baseline to compare against.
- **2** — Puts offered rate and served rate on one panel so the gap is visible, with the service's capacity marked, plus a panel showing attempts as a multiple of a normal-day baseline. States that the error-rate alert is a lagging signal here.
- **3** — Also calls out that the latency percentile will pin at the client timeout and therefore stops being informative, prefers goodput — requests answered usefully and in time — as the headline number, and defines an alert on the offered-to-served gap with a threshold justified by Saturday's data.

### 3. Bounding the multiple

- **0** — Proposes only "reduce the retry count", or more capacity with no figure.
- **1** — Adds jitter or backoff and treats the problem as solved.
- **2** — Introduces a retry budget expressed as a share of successful traffic, adds full jitter, and lowers the timeout to something derived from the healthy latency distribution rather than a round number. Explains that the budget is the part that makes the worst case a bounded number.
- **3** — Also adds server-side protection that does not depend on client behaviour at all — admission control or shedding at the gateway, and a circuit breaker in front of session so that a failing dependency is not retried into the ground — and states what the gateway should return when it sheds, so the app's own retry logic is not triggered by the protection.

### 4. Reaching installed clients

- **0** — Assumes an app release, or does not address the mobile client at all.
- **1** — Suggests a remote configuration or feature flag without saying how the client gets it when the system is failing.
- **2** — Puts the retry policy in a server-supplied configuration the client fetches and caches, and has the server express backpressure in the response itself — a Retry-After, or a signal the client is required to honour — so the control exists on the server side on the day.
- **3** — Also handles the bootstrap problem: the configuration endpoint has to be reachable and cheap when everything else is overloaded, so it is served separately from the overloaded path, with a long cache lifetime and a conservative default baked into the app for the case where it has never been fetched.

### 5. Reporting cost honestly

- **0** — No business-facing account, or an account with no numbers.
- **1** — States the outage duration and user impact without connecting it to the proposed work.
- **2** — Gives the impact in terms the business recognises (minutes of degraded checkout or sign-in, affected users, requests not served) and states the cost of the fix, including any capacity the retry allowance requires.
- **3** — Also names the choice explicitly: either buy headroom for the worst-case multiple, or bound the multiple so the headroom is not needed, and recommends one with its reasoning. Notes that the retry policy had been in place since before the current traffic level, so the risk had been growing silently, and proposes how that class of latent risk gets reviewed rather than rediscovered.

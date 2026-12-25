## Prompt

You own the search service at a marketplace. It serves 6,000 queries a second
from a fleet of 120 instances, each with a pool of 300 request threads and a
pool of 40 database connections. A query does four things: reads the query
log, looks up the index, calls a pricing service for the top 40 results, and
calls a personalisation service for a re-rank. Pricing and personalisation are
owned by other teams; personalisation is optional and its results improve
relevance by a few percent.

Last Tuesday personalisation began taking 6 seconds to answer instead of 40 ms,
without ever returning an error. Search stopped serving anything within four
minutes. Personalisation was repaired 20 minutes later and search did not
recover; the fleet was restarted at minute 48 and search came back, then fell
over again within ninety seconds. Full service resumed at minute 71.

Write the design response. Cover the mechanism — which bounded resource failed
and why the arithmetic says what it says; what you would change so that a slow
personalisation cannot do this again; how you would detect it in under two
minutes next time; the recovery sequence you would run, in order, including why
the restart at minute 48 did not hold; and what you would deliberately not do,
with the reason.

## Rubric

### 1. Naming the mechanism precisely

- **0** — Describes the incident as "personalisation went down" or blames the other team, with no account of why search was affected.
- **1** — Identifies that a shared resource ran out, but does not say which one or show the arithmetic that makes 6 seconds fatal.
- **2** — Names the request-thread pool (and the connection pool as a second candidate) and does the sum: 300 threads divided by a 6-second hold is 50 queries a second per instance, against a per-instance share of 50 queries a second at baseline — so the margin disappears entirely. States that no error rate rose, which is why error-based defences did nothing.
- **3** — Also distinguishes slow from down explicitly, explains that queueing delay is why the caller's p99 and personalisation's own dashboard disagreed, and notes that the index lookups and pricing calls that never needed personalisation failed for want of a thread rather than for any reason of their own.

### 2. Making a slow dependency survivable

- **0** — Proposes only "ask the personalisation team to be faster", or adds monitoring alone.
- **1** — Adds a circuit breaker and leaves it there, with no stated timeout.
- **2** — Bulkheads personalisation into its own small allowance of threads, sets a timeout well inside the end-to-end budget so a slow call is declared failed quickly, and makes personalisation's absence a degraded result rather than an error — it is optional, so the correct behaviour is to return unpersonalised results.
- **3** — Also makes the breaker's threshold and the timeout consistent with each other (a breaker in front of a long timeout trips after the pool is gone), propagates a deadline so downstream work is abandoned once the caller has given up, and says what the search page looks like with personalisation off, so that degradation is a designed state rather than an accident.

### 3. Detection inside two minutes

- **0** — Relies on customer reports, or on an alert that already existed and did not fire in time.
- **1** — Adds an alert on search error rate, which is the symptom that appeared last.
- **2** — Alerts on the leading indicators: threads in use as a fraction of the pool, connection pool waits, and per-dependency latency measured at the caller rather than at the dependency. Explains why success-rate alerts are late here.
- **3** — Also separates offered rate from served rate on one graph so the gap is visible at a glance, puts queue depth and time-spent-waiting on the dashboard, and states a target time to detect with the alert thresholds that would have met it on Tuesday's data.

### 4. The recovery sequence

- **0** — No sequence, or "restart everything" with nothing before or after it.
- **1** — Lists plausible actions without an order, or orders them without a reason.
- **2** — Gives an ordered sequence: repair or cut off the dependency, reduce offered load (shed at the edge, disable client retries), then restart or drain to clear the backlog, then restore load gradually. Explains that the minute-48 restart failed because empty pools were put straight back under full offered load.
- **3** — Also explains the state as metastable — the bad state is fed by retries, cold caches and work already past its deadline — so recovery requires an intervention rather than patience, and specifies how load is restored (in steps, with a metric that has to hold at each step before the next).

### 5. What you would deliberately not do

- **0** — No answer, or proposes scaling up as the main remedy without qualification.
- **1** — Mentions one thing to avoid without a reason.
- **2** — Rules out adding instances during the cascade, with the reason: more instances means more connections to the same database, more cold caches to fill, and more hosts arriving at once. Rules out raising the timeout to reduce the error count, which hides the signal and lengthens the hold.
- **3** — Also declines at least one defence on cost grounds with a stated trade — for example, not bulkheading every dependency, because per-dependency pools have to be sized for their own peaks and the total capacity goes up — and is explicit that making personalisation synchronous-but-optional was itself the design decision under review.

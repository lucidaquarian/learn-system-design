## Prompt

An eight-year-old Rails application serves a B2B scheduling product. It runs on
three identical virtual machines behind a layer 7 load balancer with
cookie-based stickiness enabled, and it has been this way since the second
machine was added.

What the application does today:

- Sessions are held in each process's memory. A session holds the user id, the
  account id, the permission set resolved at sign-in, and a shopping-cart-like
  draft booking that may be half-built for twenty minutes.
- Uploaded attachments (average 2 MB, about 9,000 a day) are written to the
  handling machine's local disk and served from there by a later request.
- Each process keeps an in-memory cache of the account's configuration, which
  takes about 90 seconds of queries to warm.
- A `cron`-style scheduler inside the application sends reminder emails at
  07:00, and a nightly invoice roll-up at 02:00. Both are guarded by a
  configuration flag set to `true` on exactly one of the three machines.
- Each process holds a pool of 25 database connections. The database accepts
  200.

Load has roughly tripled in a year and peaks are four times the daily median.
The team wants to autoscale between 3 and 30 instances, and to deploy during
the working day instead of at 23:00 on Thursdays.

Design the path from here to there. State your assumptions, and derive any
number your argument depends on that the prompt does not give you.

## Rubric

### 1. Assumptions and derived numbers

- **0** — No assumptions stated; no arithmetic.
- **1** — States assumptions but argues from adjectives rather than figures.
- **2** — States assumptions about the request mix and session size, and derives the figures the design needs — for example total connections at 30 instances, or the memory a session store must hold given concurrent users and session lifetime.
- **3** — Also derives the attachment storage growth and the per-request budget the session lookup must fit inside, and uses one of those figures to rule an option out.

### 2. Sessions: the mechanism and the trade

- **0** — Says "move sessions to Redis" or "use tokens" with no comparison.
- **1** — Picks one of the two and gives a reason, without naming what it costs.
- **2** — Compares a shared store against a signed token on revocation latency against per-request cost, and picks one for this application with the permission set and the twenty-minute draft booking as the deciding facts.
- **3** — Also treats the draft booking separately from the session proper, noting that a half-built booking is application data rather than session state and arguing where it belongs.

### 3. The state that is not the session

- **0** — Addresses sessions only.
- **1** — Notices the attachments or the scheduler, with no plan for either.
- **2** — Gives a concrete destination for all four of attachments, the warm cache, the in-process scheduler and the connection pools, and says what each change costs.
- **3** — Also recognises that the 90-second cache warm becomes a per-instance cost paid on every scale-out, and proposes something specific about it — a shared cache tier, a smaller working set, or accepting a slower first minute with the reasoning stated.

### 4. The connection ceiling

- **0** — Does not mention the database connection limit.
- **1** — Notes that 30 instances would exceed 200 connections.
- **2** — Computes the ceiling (30 x 25 = 750 against 200), identifies it as a hard blocker on the target fleet size, and proposes a pooler, a smaller per-instance pool, or both, with the consequence of each.
- **3** — Also observes that the stateless tier can scale past what the data tier can accept, so the autoscaler needs a bound that comes from the database rather than from the instance count the application can run.

### 5. Sequencing and verification

- **0** — Presents an end state with no order of work.
- **1** — Gives a rough order but no way to tell a step worked.
- **2** — Orders the work so that stickiness is removed last, and names the signal that each earlier step is safe — for example sign-out rate, attachment 404s, duplicate reminder emails.
- **3** — Also names how the team proves statelessness before trusting the autoscaler, such as terminating an instance under load in a controlled window, and states what result would send them back a step.

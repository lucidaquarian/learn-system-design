## Prompt

You own an internal expense-approval tool. It serves 4,000 employees, runs on
one application server and one managed Postgres instance, and has never had an
incident. The database holds 90 GB.

The company has decided to sell it. The go-to-market plan says "2 million
customers in year one", and your director has asked for "an architecture that
can handle that growth" by Friday. Nobody in the thread has stated a request
rate, a data volume, or a latency requirement.

Write the reply. It must do three things, in this order.

First, convert the adjective into exponents: state the handful of questions
whose answers would actually change the design, and say what you will assume for
each until someone answers. Derive, do not guess, the figures that follow from
the assumptions you state.

Second, say which of your assumptions the design is most sensitive to — the one
where being wrong by ten times changes what you build — and which ones could be
wrong by ten times and change nothing.

Third, name the thresholds. For each of request rate and data volume, say the
number at which the current shape stops working and what has to change when it
does, and say explicitly which parts of the current system you are **not**
proposing to change and why.

You are not being asked for an architecture diagram. You are being asked for the
numbers that decide whether one is needed.

## Rubric

### 1. Turning the adjective into numbers

- **0** — Designs a system without converting "2 million customers" into any rate or volume.
- **1** — Quotes the 2 million figure but treats it as a request rate, or produces per-second numbers with no stated assumptions behind them.
- **2** — States assumptions explicitly (active share of registered customers, actions per active user per day, bytes per record), derives average and peak per-second rates from them, and shows the arithmetic.
- **3** — Also says which questions would have to be asked of the business to replace each assumption, and distinguishes registered users from active users from concurrent users rather than using one number for all three.

### 2. Choosing the right precision

- **0** — Carries exact figures through a calculation that began with a guess, or refuses to estimate without better data.
- **1** — Rounds inconsistently, or presents a single point estimate as if it were a measurement.
- **2** — Rounds to one significant figure and a power of ten, and says plainly that the estimate exists to choose between shapes rather than to size an order.
- **3** — Also brackets the estimate — a low case and a high case an order of magnitude apart — and shows that the design choice is the same across the plausible range, or identifies where in the range it stops being the same.

### 3. Sensitivity

- **0** — Treats every assumption as equally important, or does not consider sensitivity at all.
- **1** — Names a "key assumption" without showing what a tenfold error in it would do.
- **2** — Identifies which figure the design is most sensitive to, shows the consequence of a tenfold error in it, and names at least one assumption that could be badly wrong without changing anything.
- **3** — Also separates the figures that move storage from the figures that move request rate, and notices the read-amplification or retry-style multipliers that make an estimate wrong by a factor rather than a percentage.

### 4. Thresholds and what changes at each

- **0** — Proposes either "it will be fine" or a distributed architecture, with no threshold attached to either.
- **1** — Says the system will need to scale without naming the load at which the current shape stops working.
- **2** — Gives a specific threshold for request rate and for data volume, and names the concrete change each one forces (more than one instance means statelessness; data beyond one machine means partitioning).
- **3** — Also states what it costs to cross each threshold before it is necessary, and identifies the threshold the business plan does not reach at all, so the work is explicitly deferred rather than silently skipped.

### 5. Communication

- **0** — Unstructured; the director cannot tell what is being asked of them.
- **1** — Follows the requested structure but buries the decision in the detail, or hedges without committing to an assumption.
- **2** — Leads with what will be built and under which assumptions, with the derivation available but not in the way, and asks the business the smallest number of answerable questions.
- **3** — Also states the strongest argument against the chosen approach — that the plan might be met and the system might need the larger shape sooner than assumed — and says what signal would trigger revisiting it.

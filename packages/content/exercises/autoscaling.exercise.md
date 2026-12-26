## Prompt

A food-ordering platform runs its order-intake service on a container
platform. The service is stateless and sits behind a layer 7 load balancer. It
writes to one Postgres primary and publishes an event per order to a queue.

What is true today:

- Instances take 4 minutes 30 seconds from launch to passing a health check,
  most of it a 3-minute image pull and a cache warm.
- Each instance runs 40 worker threads and a pool of 20 database connections.
  The primary accepts 500 connections and currently sits at 60% of them.
- One instance serves about 220 orders per minute before queueing begins.
- The autoscaler is target tracking on CPU at 65%, minimum 6, maximum 40,
  with a 300-second cooldown on both directions.

The load, measured over the last quarter:

- A weekday base of about 1,100 orders per minute.
- A lunch peak from 11:40 to 13:10 reaching 4,200 orders per minute, rising
  over roughly 15 minutes.
- An evening peak from 18:00 to 20:30 reaching 6,800 orders per minute.
- Roughly twice a month, a national television advertisement runs and intake
  goes from base to 9,000 orders per minute in under two minutes. The last two
  occurrences were a partial outage.

CPU at the evening peak measures 38%.

Design the autoscaling policy you would run, and say what else has to change
for it to work. State your assumptions and derive any number your argument
depends on that the prompt does not supply.

## Rubric

### 1. Assumptions and derived numbers

- **0** — No assumptions; no arithmetic.
- **1** — States assumptions but argues without figures.
- **2** — Derives the instance count each named load level requires from the 220 orders-per-minute figure, and states what utilisation target that implies.
- **3** — Also derives the fleet's total connection demand at those instance counts and compares it against the 500-connection limit, using the result as a constraint on the policy rather than as a footnote.

### 2. Choosing the signal

- **0** — Keeps CPU, or changes the signal with no reasoning.
- **1** — Notes that 38% CPU at peak means CPU is the wrong signal.
- **2** — Proposes a signal that measures saturation for this service — requests in flight per instance, worker pool utilisation, or queue wait — and explains why it leads CPU here.
- **3** — Also applies a test to candidate signals (would adding instances bring this number down?) and explicitly rejects at least one tempting metric, such as p99 latency or database CPU, with the reason.

### 3. The advertisement spike

- **0** — Assumes the autoscaler will cope.
- **1** — Notes that 4 minutes 30 seconds of warm-up is too slow, with no remedy.
- **2** — Shows that the fleet cannot arrive in time and proposes at least one concrete mechanism that does not depend on the warm-up — scheduled or pre-warmed capacity around the known advertisement slots, a standing headroom target, queueing intake, or shedding non-critical work.
- **3** — Also attacks the warm-up itself with something specific (image pre-pull, a smaller image, deferring the cache warm behind a readiness gate) and states what that would change the number to.

### 4. Stability and the policy itself

- **0** — Gives no concrete policy values.
- **1** — Gives a target and bounds with no reasoning about oscillation.
- **2** — Gives a target utilisation justified by the warm-up, an asymmetric pair of cooldowns or step sizes with scale-in the slower of the two, and an evaluation window, each with a reason.
- **3** — Also reasons about what the minimum should be overnight, and about the interaction between a short evaluation window and a long warm-up.

### 5. What autoscaling cannot fix

- **0** — Treats the compute tier as the whole system.
- **1** — Mentions the database without analysis.
- **2** — Identifies the connection ceiling as the real bound on the maximum, computes where it bites, and proposes a pooler, a smaller per-instance pool, or a lower maximum — and says what each costs.
- **3** — Also considers the queue consumers and the write path at 9,000 orders per minute, and states which part of the system should degrade first and how, rather than assuming the whole platform scales together.

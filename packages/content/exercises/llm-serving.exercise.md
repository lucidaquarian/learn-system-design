## Prompt

You own the inference platform for a company whose product is a coding
assistant. One model, self-hosted on 12 GPU replicas. Each replica holds the
weights in 46 GB of an 80 GB device.

Traffic has two shapes that share the fleet.

**Interactive completions.** 55 requests per second at peak, prompts of 2,000 to
9,000 tokens (the file and its neighbours), replies of 20 to 120 tokens. The
product is unusable if the first token takes longer than 400 ms.

**Background review jobs.** A queue of whole-pull-request reviews, prompts of
20,000 to 60,000 tokens, replies of 400 to 2,000 tokens. Roughly 9,000 a day,
with no latency requirement beyond "the same working day".

Today both go to the same endpoint, first come first served, with an unbounded
queue. At peak, first-token latency for completions reaches 6 seconds and the
team's answer so far has been to add replicas. Capacity planning is a
spreadsheet of requests per second. A new replica takes six minutes to serve its
first token, and the cloud region has sometimes had no GPUs available for an
hour.

Give the design. State your assumptions and derive any number your argument
depends on that the prompt does not supply.

## Rubric

### 1. Assumptions and derived numbers

- **0** — No assumptions and no arithmetic.
- **1** — Reasons qualitatively about load, with no figures.
- **2** — Derives the figures the argument needs: memory available per replica after weights, roughly how many concurrent requests of each shape that admits, and the token throughput the two workloads demand against what the fleet supplies.
- **3** — Also shows that the two workloads differ by an order of magnitude or more in tokens per request, and therefore that a requests-per-second capacity model cannot describe this fleet at all.

### 2. Diagnosing the 6-second first token

- **0** — Attributes it to insufficient replicas.
- **1** — Identifies queueing without saying what is at the head of the queue.
- **2** — Explains that a 60,000-token prefill occupies the arithmetic units while it runs, so an interactive request arriving behind one waits for it, and that an unbounded shared queue makes this arbitrarily bad under load.
- **3** — Also distinguishes the queueing delay from the prefill delay with the measurement that would separate them, and notes that adding replicas moves the mean without removing the head-of-line case.

### 3. The serving design

- **0** — Keeps one undifferentiated pool.
- **1** — Proposes separate queues but shares the same replicas with no scheduling rule.
- **2** — Separates the two workloads — distinct pools, or one pool with priority and a cap on how much prefill a batch admits at once — and justifies it from the prefill/decode asymmetry rather than from tidiness. Specifies continuous batching and says what it buys on mixed-length traffic.
- **3** — Also gives the batch admission policy concretely, including what bounds a batch (predicted tokens, not request count), and what the background pool does with its slack when interactive traffic is low.

### 4. Overload and capacity that cannot burst

- **0** — Relies on autoscaling.
- **1** — Adds a queue bound with no stated behaviour at the bound.
- **2** — Specifies admission control with an explicit refusal and a retry hint for interactive traffic, a durable queue for background work, and a provisioning plan that accounts for a six-minute cold start and the possibility of no capacity being available.
- **3** — Also states what degrades rather than fails when the fleet is short — shorter context, a smaller model, fewer suggestions — and who decides, with the signal that triggers it.

### 5. Communication

- **0** — Unstructured; a reader cannot follow the design.
- **1** — Follows a structure but buries the decision.
- **2** — Leads with the diagnosis and the single structural change that follows from it, then supports it with the arithmetic.
- **3** — Also states the strongest argument against separating the pools — lower average utilisation of expensive hardware — and quantifies roughly what that costs against what it buys.

## Prompt

A reporting service runs on a single 8-core machine with 32 GB of memory. It
serves 180 requests a second at peak, averaging 55% CPU, and peaks have grown
roughly 15% a quarter for the last four quarters. Response times are acceptable.

Two facts complicate it. Report generation holds intermediate results in
process memory for up to 90 seconds, and the largest report currently needs
about 11 GB. And once a night a job walks the whole dataset and assumes it is
the only process doing so.

The team has proposed rebuilding the service as a horizontally scaled fleet
behind a load balancer. You have been asked for a recommendation.

1. Project when the current machine runs out, stating your growth assumption and
   what "runs out" means — CPU, memory, or something else. Say which constraint
   binds first and how confident you are.
2. Price the vertical option. What machine would you move to, what does it buy
   in time, and where is the ceiling?
3. Price the horizontal option honestly. Work through what the two complicating
   facts specifically require before a second instance can serve traffic at all.
4. Make a recommendation with a trigger: not just what to do now, but the
   observation that would change the answer.
5. Identify what you would do before either option, and say what it would have
   to achieve to make both unnecessary for another year.

## Rubric

### 1. Projecting the ceiling

- **0** — No projection, or a projection with no stated assumption.
- **1** — Extrapolates growth but considers only one resource, usually CPU.
- **2** — Projects both CPU and memory against the growth rate, states which binds first and roughly when, and says what level of utilisation counts as out of headroom and why.
- **3** — Also notes that the 11 GB report against 32 GB of memory is a much tighter constraint than the CPU figure suggests, that concurrent large reports could exhaust memory long before the CPU projection says so, and that the growth rate itself is an extrapolation from four points.

### 2. The vertical option

- **0** — Dismisses vertical scaling, or proposes it with no sizing.
- **1** — Proposes a larger machine without saying how much time it buys.
- **2** — Names a target size, computes the headroom it provides against the growth rate in quarters or months, and identifies where the vertical ceiling eventually falls.
- **3** — Also accounts for the sub-linear return — that four times the cores will not serve four times the requests — and so sizes on measured behaviour or a conservative multiplier rather than on specification.

### 3. The horizontal option, honestly priced

- **0** — Treats horizontal scaling as adding instances behind a load balancer.
- **1** — Mentions statelessness in general terms without connecting it to the service described.
- **2** — Works through all three demands for this specific service: the 90-second in-process intermediate results must move or the balancer must be made sticky, the nightly job needs leader election or a lock so it does not run on every instance, and coordination machinery has to be built and operated.
- **3** — Also prices the consequences rather than only the work: where the 11 GB of intermediate state would go, what that does to the cost and latency of generating a report, and that the lock service and the shared store are new shared failure domains the single machine did not have.

### 4. Recommendation and trigger

- **0** — No clear recommendation, or one that does not follow from the analysis.
- **1** — Recommends an option with reasoning but no condition for revisiting it.
- **2** — Gives a clear recommendation justified by the projection and the two costings, with a named trigger — a utilisation level, a date, a report size, a growth rate — that would change it.
- **3** — Also distinguishes capacity reasons from availability reasons, noting that if the service must survive the loss of its one machine then horizontal is required whatever the projection says, and states which reason is actually driving the proposal on the table.

### 5. Making the work cheaper first

- **0** — Does not consider reducing the work.
- **1** — Suggests optimisation in general terms.
- **2** — Proposes concrete reductions — caching or precomputing reports, streaming rather than buffering intermediates, moving the nightly walk off the serving machine — and estimates what each would recover.
- **3** — Also sets the bar quantitatively: states what reduction in peak CPU or peak memory would postpone both options by a year, and says how to tell within a sprint whether that reduction is achievable.

## Prompt

You have joined a team running a payments API. The contract with the largest
customer says 99.95 per cent availability, measured monthly. Nobody on the team
can tell you how many minutes that is, and nobody can tell you whether last
month met it.

The request path is: a DNS name, a cloud load balancer, three application
instances in one availability zone, a shared Redis cache, a primary Postgres
instance with a replica in the same zone, and a synchronous call to an external
fraud-scoring vendor whose own contract promises 99.9 per cent.

Produce an availability analysis.

1. Convert the target into minutes per month and per year, and state what a
   single 25-minute incident does to the monthly budget.
2. Estimate the availability of the path as it stands. Show the composition
   arithmetic, state the availability you assume for each component, and say
   which of your assumptions you are least sure of.
3. Identify every place where the design assumes failures are independent when
   they are not.
4. Propose the two changes with the best return, with the arithmetic for what
   each one buys. Say what each costs, and name one plausible change you are
   explicitly rejecting as not worth it.
5. Say what the team must measure to know whether the target was met, including
   what counts as down, who decides, and from where it is observed.

## Rubric

### 1. Converting the target

- **0** — Does not convert the percentage into time, or converts it incorrectly.
- **1** — Gives an annual figure only, or a monthly figure without showing the arithmetic.
- **2** — Gives both windows correctly (about 22 minutes a month, about 4.4 hours a year), shows the working, and prices the 25-minute incident against the monthly budget rather than the annual one.
- **3** — Also notes that a target measured monthly and the same target measured annually are different commitments, and says which is harder and why it matters for how the team plans maintenance.

### 2. Composing the path

- **0** — Quotes a single component's availability as the system's, or gives a figure with no arithmetic.
- **1** — Recognises that components in series multiply but applies it to only part of the path, or omits the vendor.
- **2** — Multiplies across every component on the critical path including the external vendor, states an assumed figure for each, computes a total, and compares it honestly against the 99.95 per cent commitment.
- **3** — Also observes that the external vendor's 99.9 per cent alone puts the contractual target out of reach while that call stays synchronous and mandatory, and treats that as the headline finding rather than a footnote.

### 3. Independence assumptions

- **0** — Treats every redundant component as genuinely redundant.
- **1** — Notices one shared failure domain, typically the single availability zone.
- **2** — Names the zone shared by the application instances and both database nodes, the single cache, the single load balancer, and the fact that three instances run the same build.
- **3** — Also reaches the non-obvious ones: the DNS record itself, the deploy pipeline that can break all three instances at once, and any shared configuration or secrets store that would take the whole path down while every box on the diagram is still running.

### 4. Proposed changes

- **0** — Proposes changes without arithmetic, or proposes the highest availability regardless of cost.
- **1** — Identifies a sensible change but does not quantify what it buys.
- **2** — Proposes two changes, shows the resulting composition arithmetic for each, and states the engineering and running cost of each.
- **3** — Also names a change being deliberately rejected with a reason tied to the numbers — for example that a second region is not justified while a synchronous vendor call caps the achievable figure — demonstrating that the target is being priced rather than maximised.

### 5. Measurement

- **0** — Does not address measurement, or assumes the existing dashboard is sufficient.
- **1** — Says availability should be measured without defining what counts as unavailable.
- **2** — Defines the success criterion precisely (which responses count as failures, over what interval, measured from where), and notes that measuring from inside the datacentre misses the failures users see.
- **3** — Also addresses partial failure: what a 5 per cent error rate for an hour does to the figure, whether degraded service counts as down, and who adjudicates a disputed month under the contract.

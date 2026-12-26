## Prompt

A games company has 62 teams across four studios, each running at least one
live service. Deployment is studio-specific: one studio has a mature internal
pipeline it is proud of, two have a mix, and the fourth has nothing but shell
scripts and a wiki page. Engineering leadership has approved a platform group of
nine people and has explicitly refused to mandate adoption.

Four facts that shape the problem. Live-service teams deploy during player-peak
windows that differ by region, so a shared release calendar is not available.
One studio's build runs on 90-minute asset-compilation jobs that would dominate
any shared build capacity. A regulated business unit — real-money features in
two markets — must produce audit evidence for every production change, and
currently does this by hand. And the mature studio's platform engineers believe
their own pipeline is better than anything a central group will build, which may
be true.

Design the platform's first year. Cover what the voluntary model implies for the
design; what ships on day one and what is deliberately deferred; the platform as
a multi-tenant system; how teams migrate and what happens to those who never do;
and what the platform team owns versus what each consuming team keeps.

## Rubric

### 1. What "no mandate" implies

- **0** — Treats voluntary adoption as a communications problem, or assumes a mandate will arrive later.
- **1** — Notes that the platform must be attractive without stating a standard.
- **2** — States the adoption bar as a sentence — better than what a team already has by more than the cost of switching, repaid within a defined period — and derives at least two design consequences from it.
- **3** — Also concludes that coverage beats elegance because the uncovered cases are permanent second systems, makes reversibility an explicit feature with a stated cost in hours, and addresses the mature studio directly rather than hoping it will come round.

### 2. Day-one scope

- **0** — Proposes a comprehensive platform, or defers the scope decision to discovery.
- **1** — Picks a narrow scope without a stated principle for the line.
- **2** — Chooses the slice that is painful for most, undifferentiated between teams, and adoptable without rewriting a service, and names specific things deferred.
- **3** — Also requires each capability to be adoptable and revertible independently, accepts the internal design cost of that, and distinguishes what teams do from what teams say they want when setting the scope.

### 3. The platform as a multi-tenant system

- **0** — Does not treat the platform's own capacity or availability as a design problem.
- **1** — Mentions shared capacity but proposes only to buy more.
- **2** — Specifies per-tenant quotas, fair queueing and a published capacity model, and handles the 90-minute asset jobs explicitly rather than as an exception.
- **3** — Also applies release discipline to the platform itself — rings, with the platform team first — treats a build-system configuration change as a production change for 62 teams, and defines in advance which failures are tenant incidents and which are platform incidents.

### 4. Migration and the teams that never move

- **0** — Assumes teams will migrate, or sets an adoption target with no mechanism.
- **1** — Proposes a migration plan without cohorts or instrumentation.
- **2** — Instruments adoption as a number from the first week, treats new services, teams in pain and teams that are fine as three different cohorts, and writes down the support tier for non-adopters before they choose.
- **3** — Also addresses the regulated business unit honestly: if the platform becomes the only practical route to audit evidence, says plainly that this is a mandate for that unit rather than presenting it as a choice, and separates that from the rest of the estate.

### 5. Ownership

- **0** — Leaves ownership implicit, or has the platform team take on deployments for teams.
- **1** — Names the platform team's scope but not what consuming teams retain.
- **2** — States that the platform owns capabilities while each consuming team keeps its availability, pager, data, business logic and the act of deploying, and names the risk of the platform team becoming the deploy team.
- **3** — Also plans for the artefacts a migration leaves behind — shims and bridges that belong to nobody afterwards — and defines the platform team's own on-call scope so that it is not absorbing 62 teams' release schedules.

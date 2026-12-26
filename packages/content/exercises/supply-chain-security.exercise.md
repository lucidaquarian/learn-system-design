## Prompt

A health-tech company ships 23 services as container images. The estate looks
like this.

- 6,100 distinct packages across all services, of which 94 are direct
  dependencies anyone chose.
- Four of the 23 services have no lockfile committed; their builds resolve
  version ranges at build time.
- Images are built in CI, but three services also have a documented
  "emergency build" path that runs on a developer machine and pushes directly
  to the registry. It has been used twice this year.
- Images are tagged `latest` and `v<build-number>`. Deployments reference
  `latest` in two environments.
- There is no SBOM, no signing, and no admission control.
- A customer's security questionnaire now requires an inventory on request,
  within one business day.

Last month a disclosure in a widely used parsing library took eleven engineers
two days to answer, and the answer was "we think so, in four services".

Design the target state and the order of work. State your assumptions, and
derive any number your argument depends on that the prompt does not supply.

## Rubric

### 1. Establishing what is actually built

- **0** — Starts with signing or SBOMs while builds remain non-deterministic.
- **1** — Adds lockfiles to the four services and stops there.
- **2** — Commits lockfiles everywhere, pins deployments to immutable digests rather than `latest`, and explains why determinism has to come before inventory and signing.
- **3** — Also addresses the emergency build path explicitly — whether it is removed, or kept and made attestable — and says what the on-call route to a fast patch becomes instead.

### 2. Inventory that can answer a question

- **0** — Generates SBOMs and stores them as files.
- **1** — Generates and stores them, with no join to deployments.
- **2** — One SBOM per artifact, keyed by image digest, stored somewhere queryable, joined to a record of which digests run in which environment — and states the query that answers "where are we affected".
- **3** — Also gives the retention and freshness rules, and says how the one-business-day questionnaire requirement is met from the same data rather than by a separate manual process.

### 3. Signing, provenance and enforcement

- **0** — Signs images with a key held by the team, with no verification step.
- **1** — Signs and verifies, with no provenance.
- **2** — Records build provenance naming commit, builder and parameters, verifies both signature and provenance at admission, and fails closed — with a stated rollout that does not break deploys on day one.
- **3** — Also reasons about the key or identity doing the signing, what its compromise would mean, and what a break-glass procedure looks like that does not simply disable the check.

### 4. Triage when the next disclosure lands

- **0** — No procedure; repeats the eleven-engineer scramble.
- **1** — A procedure that treats all findings as equally urgent.
- **2** — Separates present from reachable, states who decides and on what evidence, and names the path to ship a patched version within hours rather than days.
- **3** — Also sets thresholds in advance — what severity and reachability combination justifies an out-of-hours release — and says what is done about a vulnerable package with no fix available.

### 5. Limiting what a hostile dependency reaches

- **0** — Treats supply chain security as entirely a detection problem.
- **1** — Mentions least privilege without applying it to this estate.
- **2** — Argues that one of the 6,100 packages will eventually be hostile, and states what the process it runs in can reach — credentials, network destinations, data — and how that is narrowed.
- **3** — Also connects this to workload identity and short-lived credentials, and names a specific service in this estate whose reach is disproportionate to its job, with what would be done about it.

## Prompt

You have joined a payments company whose configuration story looks like this.
There is a web console. An engineer types a value, clicks save, and 1,400 hosts
across four services pick it up on their next ten-second poll. The console
authenticates against the company's single sign-on and is deployed as one of
the four services. There are roughly 900 live values: timeouts, pool sizes,
feature flags, routing weights, per-merchant limits. About 40 changes are made
a week. None of them appear in the deploy log. There is no schema. The last
three severity-one incidents were all configuration changes, and in one of them
the console itself was unreachable for eleven minutes.

You have one quarter and two engineers. Design the configuration system you
would build, and the order you would build it in.

Cover: which controls you add and in what sequence, with the reasoning for the
order; how a change gets from an engineer's intent to 1,400 hosts; what the
path back looks like and what it must not depend on; how you treat the 900
existing values, which have never been validated; and how you would know, a
quarter later, whether any of it worked.

## Rubric

### 1. Sequencing the controls

- **0** — Lists controls with no order, or proposes to build everything at once.
- **1** — Proposes a sensible set (schema, canary, gradual rollout, audit log) but orders them arbitrarily or by ease of implementation alone.
- **2** — Orders by expected value: schema validation first because it is cheap and catches the most common shape before anything is applied, then a shared change log so incidents can be diagnosed, then canary and gradual rollout, which cost more and need the first two to be useful.
- **3** — Also justifies the order against this company's evidence rather than in general — three incidents, 40 changes a week, 900 unvalidated values — and names what is deliberately not being built this quarter and why that is acceptable.

### 2. The change pipeline

- **0** — Describes only the current console, or proposes review without a mechanism.
- **1** — Describes a pipeline with validation and rollout but not how it is enforced, so a determined engineer can still save a raw value.
- **2** — Describes the full path — typed value, schema check at entry, stored as a numbered version, applied to a canary cohort, held for a stated interval against named metrics, promoted in stages, with the rollout visible and pausable — and says where the enforcement point is, so there is no route that bypasses it.
- **3** — Also graduates the controls by blast radius rather than applying one process to all 900 values, so a per-merchant limit is cheap to change and a fleet-wide pool size is not, and is explicit that the whole appeal of configuration is its speed, so a process heavy enough to destroy that will be worked around.

### 3. The path back

- **0** — Does not address rollback, or assumes the console will be available.
- **1** — Proposes keeping previous values so they can be re-applied.
- **2** — States the dependency rule plainly: configuration serving must not run on the fleet it configures, so the console and store move off the four services. Adds fail-static clients that keep the last good value when the store is unreachable and report loudly that they are doing so, and makes reversal the promotion of a stored version rather than a retyped number.
- **3** — Also treats the path back as a system with its own failure modes: names what the console now depends on and whether that is acceptable, provides a documented and permissioned break-glass route so the next engineer does not have to invent the direct store write under pressure, and schedules a rehearsal that rolls a real value back through the real mechanism and times it.

### 4. The 900 existing values

- **0** — Ignores the existing values, or proposes to validate all of them before anything else ships.
- **1** — Proposes writing schemas for all 900 as a project.
- **2** — Treats the backlog incrementally: a schema is required for any value that is changed from now on, the highest-blast-radius values are done first, and values with no schema are flagged rather than blocked, so the new system ships without waiting on the backlog.
- **3** — Also loads the real production values into the test suite so an unparseable or invariant-violating value fails in CI rather than in production, and identifies the values that are dangerous because of their combination rather than individually — the accumulated feature flags — saying what is done about a combination space nobody has evaluated.

### 5. Knowing whether it worked

- **0** — Proposes to see whether there are fewer incidents.
- **1** — Counts incidents or tracks adoption of the new console.
- **2** — Names leading measures that move before an incident would: the share of changes that go through the pipeline, the share of values with a schema, the number of changes rejected at entry, and the measured time from "wrong value saved" to "previous value live" from the rehearsals.
- **3** — Also states what would count as evidence the design is wrong — changes being made outside the pipeline, which means the process is too heavy, or canaries passing changes that later fail, which means the cohort is unrepresentative — and says what would be changed in response to each.

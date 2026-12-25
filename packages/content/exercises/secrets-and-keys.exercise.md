## Prompt

A payments company runs 46 services across three regions. An audit has just
produced the following inventory.

- 212 secrets in use. 89 are in environment variables set by the deployment
  system, 71 are in per-host configuration files, 38 are fetched from a secret
  manager at start-up, and 14 are in source control (12 of those in files that
  were later edited to remove them).
- The signing key for customer-facing webhooks has not been rotated since the
  service launched, 4 years ago. 3,100 customers verify signatures with it.
- The database credential used by the batch pipeline is held by 9 long-running
  workers that open a connection pool at start-up and keep it for days.
- One shared key encrypts 40 TB of stored card metadata. There is no key
  hierarchy.
- There is no secret scanning on the push path. The audit found the 14
  committed secrets by hand.

Regulatory review requires that every secret be rotatable within 24 hours and
that the company can demonstrate rotation has happened at least annually.

Design the target state and the sequence to reach it. State your assumptions,
and derive any number your argument depends on that the prompt does not
supply.

## Rubric

### 1. Assumptions and triage

- **0** — No assumptions; treats all 212 secrets as one undifferentiated pile.
- **1** — States assumptions but orders the work by convenience rather than by exposure.
- **2** — States assumptions about deploy cadence and consumer lifetimes, and ranks the inventory by what each secret reaches and how many copies of it exist — putting the 14 committed secrets first because they are already leaked.
- **3** — Also derives a figure that constrains the plan, such as how long the batch workers' connection lifetime makes the minimum safe watch window, or what the 24-hour requirement implies for the slowest consumer in the fleet.

### 2. Rotating the webhook signing key

- **0** — Proposes a single switch, or declares the key un-rotatable because customers depend on it.
- **1** — Proposes notifying customers and switching on a date.
- **2** — Publishes a key set so both keys verify at once, rolls signing onto the new key, and only retires the old one after verification against it has stopped — with the key identifier carried alongside the signature so a verifier knows which to try.
- **3** — Also says how usage of the old key is measured across 3,100 external verifiers that the company does not operate, and what happens to the customers who never migrate.

### 3. Where secrets live in the target state

- **0** — Proposes "use a secret manager" with no treatment of the path from store to process.
- **1** — Consolidates onto a secret manager without distinguishing long-lived from short-lived credentials.
- **2** — Gives a target for each class of secret, moves the per-host files and committed values off that path entirely, and prefers credentials issued on demand wherever the workload can authenticate for itself — saying what that removes from the rotation problem.
- **3** — Also handles the batch workers explicitly: a credential cached at start-up for days defeats a 24-hour rotation requirement, and the design must either shorten that hold or make the worker re-acquire.

### 4. The 40 TB key

- **0** — Proposes re-encrypting 40 TB on every rotation, or leaves the single key in place.
- **1** — Proposes a key hierarchy without saying what rotating it would involve.
- **2** — Introduces per-object data keys wrapped by a key held in a key management service, explains that rotating the wrapping key re-encrypts only the small keys, and states what the migration of existing data costs.
- **3** — Also reasons about blast radius explicitly — what a single leaked data key now reaches against what the current shared key reaches — and chooses the granularity of the data key with that in mind.

### 5. Detection, response and evidence

- **0** — No scanning, no leak procedure, no way to demonstrate compliance.
- **1** — Adds scanning but gives no response procedure or ordering.
- **2** — Puts scanning on the push path, accepts and plans for false positives, and gives a leak procedure that rotates before investigating and assumes the credential was used.
- **3** — Also names the evidence the annual requirement needs — an inventory with last-rotated dates, the verifier metrics that prove an old key stopped being used — and the signals that would show a rotation going wrong mid-flight.

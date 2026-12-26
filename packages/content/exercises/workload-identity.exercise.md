## Prompt

A logistics company runs 74 services on Kubernetes across two clusters, plus
19 workloads that are not on Kubernetes: cron jobs on virtual machines, two
legacy applications on fixed hosts, and a data pipeline on a managed service.

Today, service-to-service authentication is a single shared bearer token,
`INTERNAL_TOKEN`, injected by the deployment system. Its value has not changed
in three years. 2,900 container images contain it. The database password, the
message broker credential and four third-party API keys are injected the same
way.

A penetration test found that a low-value internal service — a status page
with no customer data — could call the settlement service's refund endpoint
and have it succeed.

Design the target state and the sequence to reach it. State your assumptions,
and derive any number your argument depends on that the prompt does not
supply.

## Rubric

### 1. Framing the problem

- **0** — Treats this as a rotation exercise: replace `INTERNAL_TOKEN` with a new one.
- **1** — Proposes per-service tokens, with no treatment of how each service obtains its own.
- **2** — Separates authentication from authorization, and identifies that the pen-test finding is an authorization failure that per-service identity makes addressable but does not itself fix.
- **3** — Also states which of the two failures is the more urgent and why, and derives what the blast radius is today from the numbers given.

### 2. Issuing identity without a bootstrap secret

- **0** — Issues per-service credentials from a store that each service authenticates to with a shared secret.
- **1** — Proposes short-lived certificates without saying how the first one is obtained.
- **2** — Uses platform attestation for the Kubernetes workloads — properties the workload cannot forge, matched against a registration entry — and says what the credential's lifetime is and when renewal happens.
- **3** — Also gives a concrete answer for the 19 workloads that are not on Kubernetes, and is explicit about which of them end up with a weaker bootstrap and why that is acceptable or how it is compensated.

### 3. Authorization policy

- **0** — No policy; relies on authenticated identity being sufficient.
- **1** — Proposes default-deny without saying how the allow list is built or maintained.
- **2** — Default-deny between namespaces with an explicit list of which identity may call which method, derived from observed traffic rather than from a guess, and a plan for keeping it correct as services change.
- **3** — Also handles end-user context: how the customer behind a call travels between services, how it is validated at each hop, and what stops a service from asserting a user it was not given.

### 4. Migration without an outage

- **0** — A flag day: everything switches to the new scheme at once.
- **1** — A phased rollout with no mechanism for accepting both schemes during it.
- **2** — Accepts both the old token and the new identity while services roll over, measures use of the old token until it is zero, and only then removes it — the same two-valid-values sequence as any key rotation.
- **3** — Also states how a service in permissive mode is distinguished from one that is enforcing, and what the rollback is for a service whose peers cannot yet present an identity.

### 5. What remains afterwards

- **0** — Claims the shared-credential problem is eliminated.
- **1** — Notes that some credentials remain, without identifying them.
- **2** — Names the connections that leave the mesh — the database, the broker, the third-party APIs — says what their credentials look like after this work, and gives the order in which they are addressed.
- **3** — Also treats the certificate authority as the new critical component: what its compromise would mean, what the expiry and renewal failure modes are, and what monitoring would catch a renewal path that has silently stopped working.

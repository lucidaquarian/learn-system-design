## Prompt

A B2B expense product has 6,400 customer organisations and 410,000 users.
Its API serves 2,800 requests per second at peak across 31 services behind one
gateway. Identity today works like this.

- The gateway validates a signed access token, 24-hour expiry, and forwards the
  decoded claims as `X-User-Id` and `X-Org-Id` headers.
- Each service trusts those headers. There is no further check in 24 of the 31
  services.
- Roles are `owner`, `admin`, `member`, `viewer`, plus 61 roles added for
  individual customers over four years.
- A reporting service holds a database credential with read access to every
  organisation's data. It takes `org_id` as a query parameter.
- Users may share an expense report with named colleagues, and with an
  approval chain that can cross organisations for agency customers.

A penetration test has just found that changing `expense_id` in a URL returns
other organisations' expenses from 9 of the 31 services, and that calling the
reporting service directly with any `org_id` works.

Design the identity and authorization architecture you would move this product
to, and the sequence you would do it in while the product keeps serving
traffic. State your assumptions, and derive any number your argument depends
on that the prompt does not give.

## Rubric

### 1. Assumptions and the shape of the problem

- **0** — No assumptions; treats the pen-test findings as two unrelated bugs.
- **1** — States some assumptions, but describes the problem as "missing authorization" without separating the questions.
- **2** — States assumptions about traffic mix, token lifetime and tenant count, and separates authentication (which works) from resource authorization (which is absent), naming the second as the cause of both findings.
- **3** — Also derives the figures the design turns on — for example the authorization checks per second implied by 2,800 requests per second, or the revocation window implied by a 24-hour token — and uses one of them to constrain the design.

### 2. Where each decision is enforced

- **0** — Proposes putting all authorization in the gateway, or leaves enforcement unspecified.
- **1** — Says services must check ownership, with no mechanism that makes it happen.
- **2** — Splits the decision explicitly: authentication and coarse route or scope checks at the gateway; per-resource checks where the resource is loaded. Explains that the second cannot move outward because the owning organisation is not known until the row is read.
- **3** — Also makes the per-resource check structurally hard to omit — a data access layer that requires a principal, a query builder that always binds the tenant, row-level security, or an interceptor that fails closed — and says how a new endpoint is prevented from regressing.

### 3. The authorization model

- **0** — Keeps 65 roles, or proposes one model for everything without analysis.
- **1** — Proposes consolidating roles, with no treatment of sharing.
- **2** — Reduces the product tiers to a small role set and chooses a model for the sharing and cross-organisation approval cases that roles cannot express, justifying the choice rather than naming a technology.
- **3** — Also addresses the cost of the chosen model on the read path — where the policy data lives, what the check costs per request, what is cached and what that caching means for how quickly a revoked share stops working.

### 4. The deputy, and the failure modes

- **0** — Rotates the reporting service's credentials and considers it fixed.
- **1** — Notes that the reporting service trusts its parameter, and removes the parameter.
- **2** — Identifies the confused deputy, gives a concrete correction (the caller's own authority carried inward, an authorization service consulted, or the privileged path separated from the user-facing one), and says what the gateway's forwarded headers are worth to a service that can be reached directly.
- **3** — Also says what the system does when the authorization dependency is slow or down — fail closed, with a named exception for which paths may degrade — and how a stolen token is cut off sooner than 24 hours.

### 5. Sequencing and evidence

- **0** — Presents an end state with no path from the current one.
- **1** — Lists work items with no order, or an order with no checkpoints.
- **2** — Gives an order that closes the 9 leaking services first and justifies that priority, with a way to run the new checks in shadow before enforcing them, and says what is logged to show whether enforcement is correct.
- **3** — Also names the signals that would show the migration going wrong — denials on paths that should pass, requests reaching a service without a principal, authorization latency at the tail — and the point at which the rollout would be stopped.

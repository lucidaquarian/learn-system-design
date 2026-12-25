## Prompt

You have been asked to design and own a model gateway for a company selling
HR software to 1,100 customer organisations.

Today:

- Nine product teams call models directly. Two providers, eleven API keys
  spread across team secret stores.
- Monthly spend has tripled in two quarters. Finance can see the total per
  provider and nothing else.
- One team's feature summarises employee performance reviews. Another answers
  policy questions from a customer's own handbook. A third drafts job
  descriptions from a public template library.
- Last month a provider degraded for 90 minutes. Four teams had outages; two
  did not, because they happened to be on the other provider. Nobody knew until
  customers reported it.
- Legal has asked, in writing, what happens to prompt text after a response is
  returned. Nobody has an answer.

Design the gateway. Say what is in it, what is deliberately not in it, and what
you would deliver first.

## Rubric

### 1. Scope: what the gateway is and is not

- **0** — A general-purpose AI platform with prompts, retrieval and templates inside.
- **1** — Limits scope without a principle for doing so.
- **2** — States the critical-path constraint explicitly and applies it: routing, accounting, limits, caching and observability in; prompts, retrieval and business logic out — with the test being whether a product team would have to change the gateway to ship their own work.
- **3** — Also says how a team gets something it needs that the gateway does not provide, so the scope boundary does not become a queue in front of one team.

### 2. Routing and the provider incident

- **0** — Round-robins across providers.
- **1** — Adds failover without health detection.
- **2** — Maps logical capability names to providers, detects degradation at the gateway from aggregate latency and error rate, and fails over — while stating plainly that failover changes behaviour and that every fallback target must be in the eval set.
- **3** — Also distinguishes the three workloads: the handbook feature has customer data and strict routing constraints, the job-description feature does not, and routing policy should be able to differ between them.

### 3. Accounting and limits

- **0** — Reports spend after the fact.
- **1** — Adds a global spend cap.
- **2** — Enforces per-tenant token buckets and spend caps at the gateway, admitting on an estimate and reconciling after, with "tenant" resolved at two levels — the product team and the team's customer organisation — and says what callers see at the limit.
- **3** — Also makes cost attributable per feature and per customer organisation without a reconciliation project, and names who is accountable for each budget.

### 4. Caching and data handling

- **0** — Caches on the prompt.
- **1** — Caches with a tenant in the key, with no reasoning.
- **2** — Scopes every cache key to the tenant and explains the cross-tenant leak it prevents; answers legal's question concretely with redaction, sampling, bounded retention, separate access control and a per-request opt-out.
- **3** — Also identifies which of the three features should never have its prompts stored at all, and says why the performance-review feature is the one that decides the policy.

### 5. Delivery and communication

- **0** — Proposes a big-bang migration of nine teams.
- **1** — Sequences the work without saying what makes teams adopt it.
- **2** — Delivers in an order where each step is independently valuable — accounting and observability before routing, since those answer the questions already being asked — and gives teams a reason to migrate beyond being told to.
- **3** — Also states what happens to a team that does not migrate, and how the gateway avoids becoming the component everyone is blocked on.

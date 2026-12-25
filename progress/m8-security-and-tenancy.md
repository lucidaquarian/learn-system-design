# m8-security-and-tenancy

Seven lessons, two widgets. All seven are written, composed, quizzed and have a
staff exercise; each passes `pnpm validate --slug <slug>` with only the
expected "not rendered" warning. Videos are left for the orchestrator's render
pass.

| Lesson                  | Layer | Words | Widget          | Coverage median |
| ----------------------- | ----- | ----- | --------------- | --------------- |
| `authn-vs-authz`        | core  | 1,082 | —               | 100%            |
| `oauth-and-oidc`        | core  | 1,064 | `OAuthFlow`     | 93%             |
| `secrets-and-keys`      | core  | 1,102 | —               | 88%             |
| `multi-tenancy`         | core  | 889   | `TenancyModels` | 90%             |
| `workload-identity`     | core  | 931   | —               | 90%             |
| `supply-chain-security` | core  | 1,026 | —               | 90%             |
| `data-residency`        | depth | 1,341 | —               | 95%             |

Every composition was checked by rendering stills and looking at them, not by
reading coordinates. The defects that review caught were all of one kind: a
label sitting on a border or on another label, which no amount of care in the
source makes visible.

## Widgets

**`OAuthFlow`** — a sequence diagram over lanes `browser | attacker | app |
auth server | API`, with three independent toggles (PKCE, intercept the code,
`openid` scope) and a panel of three token cards plus a verdict.

The widget originally showed both the app and the attacker successfully
redeeming the same authorization code with PKCE off. That is wrong: a code is
single use. It now models the race honestly — the attacker redeems first, the
app's exchange returns `400 invalid_grant`, and the attacker calls the API
"to the wrong caller". The verdict text says so, because the loser of that
race is the signal a real deployment would see.

**`TenancyModels`** — four models over one fixed scenario (500 tenants, 12
million rows, a median tenant holding 24,000). Four meters per model
(isolation, cost per tenant, operational load, noisy neighbour risk) and one
readout: what `SELECT * FROM invoices` with no tenant predicate returns. Only
the pooled model answers with every tenant's data; the rest answer with one
tenant's and name the layer that refused. The tenant boundary in the
cluster-per-tenant drawing is a **solid** rect, per D-030 — a tenant boundary
is a hard edge, not a grouping you chose.

## Judgement calls

- **`multi-tenancy` has four rungs, not the Appendix's literal four items.**
  The scope contract lists "shared everything, shared database with a tenant
  column, database per tenant, cluster per tenant". The first two read as the
  same arrangement described twice, so the ladder is: shared everything
  (separation in application code only) / isolated by the database (row-level
  security or a schema per tenant) / database per tenant / cluster per tenant.
  That keeps four distinct rungs and makes the lesson's argument — _which
  layer refuses the bad query_ — turn on a real difference at each step.

- **Dependency count.** `supply-chain-security` says 396 transitive
  dependencies rather than a rounder number, because the composition draws
  them as a 36 x 11 grid and the drawn count and the stated count have to
  match. The lesson text says "four hundred", which it is.

- **Scene 2 of `secrets-and-keys` keeps the naive single-switch rotation on
  screen** beside the two-key chart for the whole scene rather than cutting to
  it. It is the thing being improved on, and a scene that cut to it and back
  would rebuild the chart under the viewer (D-031).

- **`workload-identity` names SPIFFE and SPIRE but leans on attestation as
  the idea.** The specification and its implementation change; the inversion
  — the workload proves nothing, the platform proves things about it — is the
  part worth remembering, so the composition draws that rather than a product.

- **`data-residency` opens on the trade-off**, as depth lessons must, and
  spends its first third on classification rather than architecture. That is
  deliberate: the common failure is applying the regional design to the whole
  estate, which is an expensive mistake that no amount of good partitioning
  fixes.

## Flagged for review

- **`oauth-and-oidc`: "the implicit flow is gone".** It is deprecated and
  removed from OAuth 2.1, and some deployments still run it. The lesson is
  phrased as "the implicit flow is gone" in the heading and qualified in the
  body; a reviewer may want the heading softened.

- **`multi-tenancy`: the 14 percent figure** in the `data-residency` video
  (the fraction of an estate a residency rule actually names) and the
  "0.004 percent median tenant" in the `multi-tenancy` exercise are
  illustrative, not sourced. They are plausible for the products described
  and are presented as one worked example rather than as a norm.

- **`supply-chain-security`: "seconds, not hours" for secret scanners** (and
  the equivalent claim in `secrets-and-keys`). Public-repository scanning is
  continuous and first probes are routinely very fast; the exact interval
  varies by platform and is not cited.

- **`workload-identity`: "a mesh authenticates the service, not the user".**
  True of the mesh's own mTLS identity. Some meshes additionally validate a
  JWT in the request and can enforce claims from it, which is a configuration
  most deployments do not use. The lesson says the authorization decision is
  still the application's, which holds either way, but a reviewer may want the
  nuance stated.

- **`data-residency`: crypto-shredding and immutable backups.** The lesson
  presents key destruction as the defensible answer for a backup you cannot
  rewrite. Whether a given regulator accepts it is a legal question that
  varies by jurisdiction, and the lesson says "defensible" rather than
  "sufficient" on purpose.

## Things another module owns

- `pnpm validate` loads every lesson's frontmatter before it filters by
  `--slug`, so one malformed file blocks validation for the whole repository.
  Three have done so during this module's work:
  `packages/content/glossary/m5-distributed-theory.yaml` (`PACELC:` written as
  a nested mapping), `packages/content/lessons/leases-and-split-brain.mdx` and
  `packages/content/lessons/slos-and-error-budgets.mdx` (an unquoted colon in
  the frontmatter `summary`). The first two were fixed by their owners; the
  third was still failing when this module finished. None were touched here.

  Each m8 lesson passed `pnpm validate --slug <slug>` cleanly, with only the
  expected "not rendered" warning, during a window when the repository parsed.

- `service mesh` and `data residency` are defined in
  `m7-scaling-compute.yaml`. Both are used with `<Term>` in m8 lessons and are
  declared in those lessons' `glossary_terms`, but the definitions live in m7's
  fragment — `pnpm validate` rejects a second, differing definition.

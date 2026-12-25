## Prompt

You are designing identity for a developer platform. Three kinds of client
need access to the same set of APIs.

1. A single-page web application, served from `app.example.com`, used by
   180,000 people. Peak 1,400 API requests per second.
2. A mobile application on iOS and Android, 640,000 installs, which must keep
   working offline for up to 30 days and then sync.
3. Third-party integrations written by customers — 2,100 registered so far —
   which call the platform API on behalf of a customer's users. Some run as
   long-lived back-end jobs; some are browser extensions.

The APIs are served by 19 services behind a gateway. A separate authorization
server issues tokens. Compliance requires that when an administrator removes a
user, that user's access ends within 5 minutes.

Design the token issuance, storage and validation scheme across all three
client kinds. State your assumptions, and derive any number your argument
depends on that the prompt does not supply.

## Rubric

### 1. Assumptions and the numbers that constrain the design

- **0** — No assumptions; no arithmetic.
- **1** — States assumptions but does not connect them to token lifetimes or validation cost.
- **2** — States assumptions about session length and request mix, and derives at least one binding figure — for example the token validation rate implied by 1,400 requests per second across 19 services, or the refresh rate implied by a chosen access token lifetime.
- **3** — Also shows how the 5-minute revocation requirement bounds the access token lifetime, and what that choice costs in refresh traffic at this scale.

### 2. Flow choice per client

- **0** — Proposes one flow for everything, or proposes the implicit flow.
- **1** — Chooses the authorization code flow but does not distinguish the three client kinds.
- **2** — Uses the authorization code flow with PKCE for all user-facing clients, explains why a browser client cannot hold a secret and what PKCE replaces it with, and chooses an appropriate grant for back-end integrations that act without a user present.
- **3** — Also handles the hard cases explicitly — the 30-day offline mobile requirement against short access tokens, and browser extensions whose redirect handling differs from a hosted application.

### 3. Token handling and storage

- **0** — Stores tokens in `localStorage` with no discussion, or does not say where tokens live.
- **1** — Notes that `localStorage` is risky and suggests cookies, without specifying attributes or what the trade costs.
- **2** — Places each token where it can be defended: refresh tokens off the browser, access tokens with a named storage decision and its attributes, ID tokens consumed by the client and never forwarded. Says what each choice costs in complexity or in requests.
- **3** — Also distinguishes the three tokens' purposes explicitly enough that a reviewer could catch an ID token being sent to an API, and proposes where that would be detected.

### 4. Validation, scopes and revocation

- **0** — Validates signature only, or relies entirely on the gateway.
- **1** — Lists some validation steps but omits the audience, or treats scopes as roles.
- **2** — Specifies the full check — signature against published keys, issuer, audience per service, expiry, and the scope the endpoint requires — and designs a scope set that is narrow enough to be meaningful to the customer granting it.
- **3** — Also gives a concrete mechanism that meets the 5-minute requirement, states its cost honestly (short lifetimes and refresh load, or introspection and a per-request lookup), and says which of the two the design chose and why.

### 5. Failure modes and operating it

- **0** — Presents a design with no failure analysis.
- **1** — Mentions that the authorization server is critical, with no plan.
- **2** — Says what happens when the authorization server or its key endpoint is unavailable, how keys are rotated without rejecting live tokens, and what a client does when a refresh fails.
- **3** — Also names the signals that would show the scheme failing — refresh failure rate, validation errors by reason, time from revocation to last successful call — and the registration and review controls applied to 2,100 third-party redirect URIs.

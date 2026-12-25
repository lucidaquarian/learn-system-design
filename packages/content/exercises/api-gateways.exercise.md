## Prompt

A company has grown from one service to eleven over three years. There is no
gateway. Each service is exposed directly, each has its own hostname, and each
implements its own token validation — three of them share a library, five
copied it at different times, and three wrote their own.

Two incidents prompted this work. A service accepted an expired token for four
months because its copy of the validation code did not check the expiry claim.
And a partner integration generated enough traffic to degrade three services at
once; no limit existed that could see their traffic as a whole.

The mobile app, which cannot be force-updated, has all eleven hostnames
compiled into a release that is eight months old and still has 30% of
installs.

Design the introduction of a gateway. Cover, in this order: what moves into it
and what deliberately does not, how you migrate eleven services and an old
mobile app without an outage, how you avoid making the platform team a
bottleneck, and how you keep the gateway available.

State your assumptions before designing anything. If you need a number the
prompt does not give you, derive it and show the derivation.

## Rubric

### 1. What moves in, and what does not

- **0** — Moves everything, or proposes a gateway without saying what it does.
- **1** — Moves authentication in, with no boundary stated.
- **2** — Moves authentication, TLS, rate limiting, routing and request identifiers into the gateway, and explicitly keeps authorisation in the services, with the reason — one answer for the system versus one per object.
- **3** — Also states a rule for future additions that someone else could apply without asking, and names something tempting that it excludes and why.

### 2. Migration without an outage

- **0** — A single cutover with no sequencing.
- **1** — Proposes a gradual migration without addressing the old mobile app.
- **2** — Puts the gateway in front incrementally, keeps the eleven existing hostnames resolving throughout for the 30% of installs that cannot be updated, and sequences services so a failure affects one at a time.
- **3** — Also derives how long the old hostnames must stay alive from a stated install-upgrade rate, says what signal would let them be retired, and states how the two validation behaviours — gateway and service copy — are reconciled during the overlap so a token is never accepted by one and rejected by the other.

### 3. Addressing the two incidents

- **0** — Does not connect the design to the incidents.
- **1** — Addresses one of them.
- **2** — Shows that single-point token validation removes the drift that caused the expired-token incident, and that a gateway-level per-client limit is the only place the partner's total traffic is visible.
- **3** — Also says what the limit should be and how it was derived, and what the partner experiences when they exceed it — including whether they can tell a limit from an outage.

### 4. Not becoming a bottleneck

- **0** — No consideration of who changes the gateway.
- **1** — Notes the risk without a mechanism.
- **2** — Lets teams declare their own routes alongside their service, deployed with it, so the gateway executes configuration rather than owning it, and says what the platform team reviews instead.
- **3** — Also names the guardrails that make self-service safe — validation of a declared route, a default-deny posture, blast-radius limits — and what happens when a team's declaration is wrong.

### 5. Availability and capacity

- **0** — Treats the gateway as always available.
- **1** — Runs more than one instance.
- **2** — Addresses redundancy and failover for the gateway itself, and recognises it as a capacity ceiling because it carries the sum of all traffic.
- **3** — Also derives the gateway's required capacity from the services' combined traffic with headroom, and names a health check that would actually detect saturation rather than returning 200 under load.

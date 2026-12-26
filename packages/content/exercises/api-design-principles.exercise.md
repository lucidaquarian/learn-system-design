## Prompt

You have inherited the public API of a scheduling product. Around 900 customer
integrations call it; you control none of them, and support tickets show that
some are running client code written four years ago and no longer maintained.

Three things are wrong with it. Validation failures return 500 with a prose
message and no code, so integrations retry them. `POST /bookings` is not safe
to retry, and the support queue contains roughly forty duplicate-booking
reports a month. And `status` is a string whose set of values has grown twice
already, each time breaking integrations that matched on the old set.

You also need a change the API cannot express additively: `attendee_email` must
become a list, because a booking can now have several attendees.

Design the remediation. Cover, in this order: how you make the write safe to
retry without requiring integrations to change on day one; how you move the
error contract to something callers can act on while 900 integrations keep
working; how you ship the `attendee_email` change; and how you know, at each
step, which integrations you would break.

State your assumptions about traffic, client behaviour and what telemetry you
have before you design anything. If you need a number the prompt does not give
you, derive it and show the derivation.

## Rubric

### 1. Making the write safe to retry

- **0** — Tells clients to stop retrying, or adds a uniqueness constraint and calls it done.
- **1** — Proposes idempotency keys without saying where the key comes from or what is stored.
- **2** — Specifies a client-supplied key per intent, what the server stores (the key, the response, the scope), the behaviour on replay, and the response when the same key arrives with a different body.
- **3** — Also commits the key record and the booking in one transaction and says why, and gives a server-side fallback — a natural key, or a dedupe window — that protects the integrations which will never send a key.

### 2. Moving the error contract

- **0** — Changes the status codes and the body shape in place.
- **1** — Defines a better error envelope but does not address the integrations relying on the current one.
- **2** — Defines the envelope (stable code, message, request id, structured details), maps today's failures onto correct status codes, and gives a transition that does not change what existing callers see — a new media type, a version, an opt-in header, or a new path.
- **3** — Also handles the integrations that are currently retrying 500s: what happens to their behaviour the day validation failures start returning 4xx, and whether that is a fix or a regression for them.

### 3. The change that cannot be additive

- **0** — Changes `attendee_email` to a list in place.
- **1** — Adds `attendees` alongside and removes the old field on a fixed date, with no measurement.
- **2** — Ships both fields, defines precisely what the old field contains once a booking has several attendees, and specifies the write path when a caller sends both.
- **3** — Also names the case where the two cannot be reconciled — an old client editing a multi-attendee booking — and chooses a behaviour for it deliberately, saying what is lost.

### 4. Knowing who you would break

- **0** — No measurement; relies on announcements.
- **1** — Says usage should be measured, without saying what is recorded or at what grain.
- **2** — Specifies per-caller, per-field, per-endpoint usage telemetry, how long it must run before conclusions can be drawn, and the threshold that would stop a removal.
- **3** — Also addresses the integration that calls rarely — monthly or quarterly — and says how the observation window accounts for it rather than mistaking silence for disuse.

### 5. Sequencing and rollback

- **0** — Ships all three changes together.
- **1** — Orders the work but does not say what makes each step safe to stop at.
- **2** — Gives an order with a reason, and states for each step whether it is reversible and what reverting costs.
- **3** — Also identifies the point of no return — the first moment a customer could have persisted something only the new contract can express — and what is done before crossing it.

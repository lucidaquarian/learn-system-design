## Prompt

A director opens a design review with one sentence and no document:

> *"Checkout is unreliable. Work out what we should build."*

That is everything you are given. Checkout is a six-year-old service: it takes
a cart, reserves stock, charges a card through a payment provider, writes an
order and sends a confirmation email. Nobody in the room has brought numbers.

Write the first five minutes of your response, then the next move.

Cover, in order: the readings of "unreliable" that are genuinely different
systems; the two or three questions you would spend, with what each one
changes; at least four things you would supply as stated assumptions rather
than ask about, each with the decision it produces; the scoping sentence you
would actually say, including what you exclude and the redirect you offer; and
the revisit condition you attach to it.

Then: the director says *"it's the payment provider timing out."* Write what
survives in your plan and what changes.

## Rubric

### 1. Separating the readings

- **0** — Treats "unreliable" as one problem and starts designing.
- **1** — Notices the prompt is vague and asks the interviewer what they mean, without proposing readings.
- **2** — Names at least three genuinely different systems hiding in the word — for example double charges, stock oversell, timeouts at the provider, and confirmation emails that never arrive — and says that each needs a different design.
- **3** — Also says what distinguishes them from the outside (they all look identical in a support ticket), and identifies which reading would be the most expensive to be wrong about, so the first question has a reason behind its priority.

### 2. The ask-or-supply split

- **0** — Asks for everything, or asks for nothing and designs on silent assumptions.
- **1** — Asks a reasonable set of questions, but several of them are things the candidate could have proposed a value for.
- **2** — Spends two or three questions on answers that change the architecture and cannot be derived, and supplies at least four other values as stated assumptions.
- **3** — Each assumption arrives with the decision it produces attached ("a few hundred orders a minute at peak, so one database still accepts the writes"), and the answer states the rule it is applying rather than only the result — ask when it changes the shape and cannot be derived, supply when it only sizes the design.

### 3. The scoping sentence

- **0** — No commitment; the answer remains a list of options.
- **1** — Commits to a direction, but without saying what is excluded or why.
- **2** — Commits in one or two sentences that name the problem, name the boundary, and state at least one exclusion.
- **3** — Also hands back a specific, cheap redirect ("if what you have is overselling stock, say so and I will design the reservation model instead"), and the exclusions are adjacent systems rather than the core mechanism, with a reason that is about surface area or ownership rather than about time.

### 4. Committing with a revisit condition

- **0** — Either refuses to commit, or commits with no account of what would change it.
- **1** — Commits and says they would reconsider if new information arrives, without naming any.
- **2** — Names the fact that would change the direction, and ideally how they would find it out before the round is over.
- **3** — The revisit condition is falsifiable and cheap to check (a correlation, a metric, a sample of failed orders), and the answer distinguishes information that would resize the design from information that would replace it.

### 5. Revising on the new fact

- **0** — Starts over, or argues that the original plan already covers provider timeouts.
- **1** — Changes direction, but without saying which earlier reasoning still holds.
- **2** — Separates what survives (the order write path, idempotency on the charge, the reconciliation job) from what changes (timeout budgets, retry policy against a provider that may have charged, a circuit breaker and a queued fallback).
- **3** — The split is justified rather than listed: each surviving element is kept because its reason was independent of the wrong premise, and the answer names what it now needs that it did not before — in particular that a timed-out charge is an unknown outcome rather than a failure, so the system needs a way to ask the provider what actually happened.

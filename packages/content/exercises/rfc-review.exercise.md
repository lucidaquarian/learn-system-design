## Prompt

You are the most senior engineer on a team of nine and you have been asked to
run the review of an RFC you did not write.

The RFC proposes replacing the company's three ad-hoc feature-flag mechanisms —
an environment variable file, a database table read on every request, and a
hard-coded list in the mobile client — with one flag service. The author is a
mid-level engineer who has spent five weeks on it. The document is fourteen
pages and the decision is on page four.

Nineteen comments have arrived. Among them:

- "The flag service is now in the request path of every service we own. What is
  the availability story?" — from the platform on-call lead.
- "Why gRPC? Everything else we run is REST." — from a staff engineer on
  another team.
- "I don't think we should build this at all. There are three vendors who do
  exactly this and we are a 60-engineer company." — from your engineering
  director, who will be in the meeting.
- "The mobile client can't call a service on every flag check — we're offline
  for minutes at a time." — from the mobile lead, who cannot attend.
- "Nit: `flag_key` vs `flagKey` is inconsistent across the examples." — from a
  teammate.
- Eleven further comments, roughly half of which are questions the document
  already answers somewhere.

You have one hour on Thursday, six attendees, and the author is anxious about
it. The flag service has a soft deadline: a product launch in seven weeks
depends on being able to roll out by percentage.

Write your plan for the review: what you do before Thursday, how you run the
hour, and what you produce at the end. Be specific about how you handle each of
the named comments, and say what you would do differently if the director's
comment had arrived on Thursday morning rather than on Monday.

## Rubric

### 1. What happens before the meeting

- **0** — Treats the meeting as the review; no work between circulation and Thursday.
- **1** — Asks the author to read the comments, with no required written replies and no triage.
- **2** — Has the author answer every comment in the thread in writing, which closes the half that are already answered in the document and the naming nit outright; triages what remains into blocking and non-blocking; and sets the agenda as the open list in order of consequence rather than as the document.
- **3** — Also reaches the mobile lead before Thursday, since their objection is blocking and they cannot attend, and brings their position into the meeting in writing so it cannot be resolved in their absence by default.

### 2. Telling a blocking objection from a preference

- **0** — Treats every comment as equally weighted, or decides by seniority of the commenter.
- **1** — Separates them by tone or by how strongly the comment is phrased.
- **2** — Applies a consistent test — can the commenter name a consequence they are not willing to accept — and classifies correctly: availability in the request path and the offline mobile client are blocking; gRPC is a preference until someone names what REST would cost here; the nit is non-blocking; and says explicitly that the author may decline the non-blocking ones.
- **3** — Also notes that two of the blocking comments are not criticisms of the author's work at all — one is a question the document should have answered, one is a constraint from outside it — and frames them that way in the room, because an author who hears "blocking" as "rejected" stops writing documents.

### 3. The director's build-versus-buy comment

- **0** — Defends the five weeks of work, or capitulates and cancels the project in the meeting.
- **1** — Notes the comment and defers it without naming what would settle it or who owns it.
- **2** — Treats it as an alternative that belongs in the options section: asks what buying is better at and records it, names the one criterion the choice turns on — for example the cost of integrating three call sites against a per-seat price at 60 engineers and the offline requirement the mobile client imposes — and says who produces that comparison and by when.
- **3** — Also recognises that this comment is differently weighted because of who made it, and handles that explicitly rather than pretending otherwise: establishes whether the director is asking or deciding, and if deciding, stops the review and reframes the hour around the build-or-buy question instead of running a design review whose premise is now open.

### 4. Running the hour

- **0** — Works down the comments in the order they arrived, until the hour runs out.
- **1** — Has an agenda, but no timeboxes and no stated outcome per item.
- **2** — Timeboxes each open item and says the box out loud; takes the build-versus-buy and gRPC items in an order that protects the blocking items; converts anything that overruns into a decision or an action with one owner and one date; has someone other than the author holding the pen; and says out loud when a decision is being made rather than a discussion had.
- **3** — Also manages the author deliberately — protects them from defending every line, keeps the discussion on the design rather than the five weeks — and states what the launch deadline does and does not justify, so the schedule does not silently become the argument.

### 5. What the review produces

- **0** — Ends with general agreement and nothing written down.
- **1** — Produces notes of what was discussed, without separating decided from deferred from open.
- **2** — Produces a record in three parts: decided, each with its reason; deferred, each with what would reopen it; open, each with one named owner and one date — and posts it where the mobile lead and anyone absent will see it.
- **3** — Also says what changes if the build-or-buy question is still open after Thursday, including what the team does about the seven-week launch in the meantime, and names the point at which continuing to build becomes a decision in itself rather than a default.

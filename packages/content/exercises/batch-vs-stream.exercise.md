## Prompt

A ride-hailing company pays drivers weekly. Three teams want numbers from the
same `trip_completed` events:

1. **Driver app** — a live earnings figure in the app, updated "within a minute
   or two", including a per-hour breakdown for the current day.
2. **Payments** — the weekly payout run, which must be exactly reproducible and
   reconcile to the cent with the trips table. Disputes are investigated up to
   90 days later.
3. **Operations** — a surge-pricing signal from completed trips per zone per
   five minutes, acted on automatically within 30 seconds.

Facts about the data:

- Trips are completed on driver phones. 4% of events arrive more than 2 minutes
  after the trip ended; 0.4% arrive more than an hour later; a handful arrive
  days later, when a phone has been offline.
- Each event carries `completed_at` set by the phone, and the gateway stamps
  `received_at`.
- Driver phones have unreliable clocks. Around 1 in 900 events has a
  `completed_at` that is clearly wrong, sometimes by weeks.

Design the processing for all three consumers. Specify windowing, which clock
each uses, watermark tolerances and what happens to late data, and how the
payout figure and the in-app figure are kept from disagreeing.

State your assumptions before you design. If you need a number the prompt does
not give you, derive it and show the derivation.

## Rubric

### 1. Matching each consumer to batch or stream

- **0** — One pipeline for all three, or picks by technology preference.
- **1** — Separates them but without tying the choice to what each consumer does with the answer.
- **2** — Streams the surge signal because it is acted on in 30 seconds, batches the payout because it must be exactly reproducible over a bounded week, and recognises the in-app figure as the genuinely hybrid case.
- **3** — Also states the test being applied — does anyone act on the answer before the next run, and does the computation need the whole set — and applies it to each consumer explicitly rather than by assertion.

### 2. Choosing the clock, with untrusted timestamps

- **0** — Uses one clock everywhere, or does not distinguish the two.
- **1** — Chooses event time for correctness without addressing the broken phone clocks.
- **2** — Uses `completed_at` for anything that must reconcile, and confronts the 1-in-900 problem: a clock-skewed event can drag a watermark forward and close windows prematurely, so timestamps must be bounded or rejected before they reach the watermark.
- **3** — Also proposes a concrete sanity rule with a derivation — for example rejecting or clamping events whose `completed_at` is more than some bound away from `received_at`, with the bound argued from the 4% / 0.4% figures — and says where rejected events go.

### 3. Watermark tolerance per consumer

- **0** — One tolerance, or none.
- **1** — Gives tolerances without relating them to the lateness distribution.
- **2** — Derives them from the data: a tolerance of a minute or two for surge, where acting fast matters more than the 4%, and a much longer one for anything the driver sees, with the arithmetic shown.
- **3** — Also identifies that no tolerance covers the events arriving days later, so the streaming path cannot be the system of record, and makes that the argument for the batch recomputation rather than a tuning exercise.

### 4. Late data policy, per consumer

- **0** — Does not say what happens to late events.
- **1** — Drops late data without measuring it.
- **2** — Chooses a policy per consumer and justifies it: dropping with a counter for surge, corrections or a grace period for the in-app figure, and no dropping at all on the payout path.
- **3** — Also handles the 90-day dispute window: the raw events must be retained and the payout recomputable for a trip that surfaces late, with a stated approach to a week already paid.

### 5. Keeping the two figures honest

- **0** — Two pipelines with independent sources or clocks.
- **1** — Recomputes in batch without specifying how the streaming figure is reconciled.
- **2** — Has both read the same stored, event-time-stamped records, so the batch result is a correction of the streaming approximation, and specifies when the in-app figure is overwritten.
- **3** — Also addresses what a driver sees when the correction moves the number down, and names the measurements that would show the two pipelines diverging — per-window delta between stream and batch, and late-event counts by age.

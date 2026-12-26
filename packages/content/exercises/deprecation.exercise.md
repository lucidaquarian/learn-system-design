## Prompt

A logistics company runs a SOAP shipment-tracking service built in 2011. It
serves 6.4 million calls a month. A REST replacement has existed for two years
and covers most, but not all, of the old service's behaviour: it has no
equivalent of the batch `trackMany` operation and returns timestamps in a
different time zone.

What is known about the callers: 71% of traffic comes from four retail partners
with named technical contacts; the rest comes from roughly 600 client
certificates, of which 90 have not been seen in 60 days and 40 were issued to
companies that no longer exist. Logs are retained for 30 days. The old service
runs on an operating system that loses vendor support in eleven months, which is
what has made this urgent.

Design the deprecation. Cover what you measure and for how long, what must be
true before any notice goes out, the sequence of signals and their dates, and
what happens to callers still present on the last day.

## Rubric

### 1. Measurement before announcement

- **0** — Proceeds from the existing 30-day logs.
- **1** — Notes that more data is needed without saying what or for how long.
- **2** — Extends retention and measures per caller rather than in aggregate: who, which operations, how often, over a window longer than the slowest plausible caller — at least a quarter, which the eleven-month deadline allows.
- **3** — Also takes the baseline before announcing anything, so later movement is attributable, and separates the population deliberately: traffic that four contacts can move, a long tail with identities but no contacts, and certificates belonging to companies that no longer exist, each of which needs a different plan.

### 2. Readiness of the replacement

- **0** — Announces the deprecation with the replacement as it stands.
- **1** — Notes the gaps but treats them as follow-up work during the migration.
- **2** — Treats the missing `trackMany` and the time-zone difference as blockers, and checks parity against the measured usage — if the batch operation carries meaningful traffic it must be built first; if nobody uses it, that is a finding, not an assumption.
- **3** — Also estimates the migration from the caller's side (SOAP to REST is not a field rename), concludes that it is a project rather than an afternoon for most integrations, and sizes the timeline against their planning cycles — plus names the cheapest useful artefact, such as a shim or a worked client example, rather than more documentation.

### 3. The sequence of signals

- **0** — One announcement and a date.
- **1** — Announcement plus reminders, with no in-band signal.
- **2** — Escalates: in-band first (a deprecation marker and the sunset date in every response), then logs and a per-caller dashboard, then email to named owners and then to whoever owns their roadmap.
- **3** — Also schedules brownouts of increasing length before the date, with the reasoning — it converts a date into an experience while the failure is short, announced and reversible — and makes the shutoff a flag held reversible for a stated window, with the final deletion identified as the only irreversible step and given an owner.

### 4. Dates, and who owns them

- **0** — No timeline, or a timeline that ends on the day vendor support lapses.
- **1** — Sets a sunset date without working backwards from the constraint.
- **2** — Works backwards from the eleven-month deadline with slack, assigns a named owner to the deprecation, and keeps the sunset earlier than the support deadline so that a slip has somewhere to go.
- **3** — Also states what a slip would cost and what would justify one, distinguishes the four partners' dates from the long tail's where that helps, and treats the operating system deadline as the hard constraint it is rather than as a target to hit exactly.

### 5. The last day

- **0** — Assumes everyone will have migrated.
- **1** — Says remaining callers will be contacted again.
- **2** — Decides in advance per group: an extension for named partners with a date and an owner, deliberate breakage for certificates belonging to companies that no longer exist, and doing the migration directly for small callers where that is cheaper than chasing.
- **3** — Also rejects a blanket extension explicitly and says why — it prices the precedent, not just the six months of carrying cost — and names what is done on the morning after: who watches, what the rollback is, how long it stays available, and what support is told to say.

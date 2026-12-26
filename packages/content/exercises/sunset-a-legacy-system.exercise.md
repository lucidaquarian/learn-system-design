## Prompt

A logistics company runs "TrackPoint EDI", a 2008 integration service that
accepts shipment files from customers over SFTP and a SOAP API, and writes them
into the shipment database. Its replacement — a REST API with a web uploader —
has existed since 2020 and carries about 94% of volume. TrackPoint runs on two
servers nobody wants to touch, costs roughly $18,000 a month all in, and holds
a library dependency with a published vulnerability that cannot be patched
without a rebuild nobody knows how to perform.

What is known: 340 customer accounts have SFTP credentials; 61 uploaded a file
in the last quarter; 9 use the SOAP API. What is not known: which humans or
systems are behind those accounts, since credentials were issued to companies
rather than people and several are shared with the customers' own freight
forwarders.

Three complications. Customs filings for two countries are generated from files
that arrive only through TrackPoint, and those filings have statutory deadlines.
The shipment records TrackPoint wrote must be retained for seven years under
transport regulations, and the oldest are from 2008. And one customer — about
11% of company revenue — has said in writing that it will not change its
integration before its own platform replacement, which is scheduled, vaguely,
for "2027 or 2028".

Produce the sunset plan.

## Rubric

### 1. Establishing who actually uses it

- **0** — Plans the migration from the 340 credentialed accounts, or assumes the 61 active accounts are the population.
- **1** — Proposes to analyse usage without naming sources or their biases.
- **2** — Builds the inventory from independent sources — transfer logs, credential records, billing or contract data — states how each is biased, and reconciles them into one list.
- **3** — Also ranks the result by consequence of failure rather than by volume, identifies the customs-filing path as the highest-consequence low-volume case, and addresses the shared-credential problem directly: an account is not a user, and the forwarders behind those credentials have to be found.

### 2. The migration ladder

- **0** — Announces a date and sends notifications.
- **1** — Offers migration support and a deadline with no ordering.
- **2** — Sequences the work from doing the migration for customers who can be converted, through incentives, through the date in renewals, to a trial shutdown and then read-only, and explains why the order matters.
- **3** — Also treats the date as the thing the ladder rests on, commits to moving it at most once, and designs the trial shutdown concretely — duration, window chosen with the customer teams, staffing, and explicit avoidance of the customs-filing deadlines.

### 3. The customer that will not move

- **0** — Assumes the 11%-of-revenue customer will comply, or lets the date slip to 2028 by default.
- **1** — Escalates to account management without framing the options.
- **2** — Frames the three options — carry them on a frozen supported instance at a price, fund the migration on their side, or lose them — with costs, and routes the decision to someone with authority over revenue.
- **3** — Also prices carrying honestly, including that the unpatchable dependency does not go away and may itself make carrying unacceptable, and sets a decision date well before the sunset date rather than letting the question arrive on the final evening.

### 4. Data, retention and the irreversible step

- **0** — Treats shutdown as the end of the project.
- **1** — Notes the seven-year retention without a plan for it.
- **2** — Separates switching the service off from deleting data by a deliberate interval, specifies what is retained and for how long, and requires an export in a documented format.
- **3** — Also requires a restore to be performed and read on new infrastructure before the old system is destroyed, addresses records from 2008 whose format may predate anything currently running, identifies any deletion obligations, and books the archive's ongoing cost and owner into the plan rather than the proposal's savings.

### 5. Ownership through the wind-down

- **0** — Does not say who operates TrackPoint during the migration, or assumes the current arrangement continues.
- **1** — Names a team for the project but not for each phase.
- **2** — Names who holds the pager through migration, trial shutdowns, read-only and the final day, and resists reducing the rotation before the system is off.
- **3** — Also names who may turn the service back on and until when, assigns the archive to a home that will still exist in seven years with a review date, and closes the sunset in the systems of record — inventory, entitlements, capacity reservations, alerts — rather than by announcement.

## Prompt

A scooter-share operator runs in 40 cities. There are 310,000 scooters, of
which about 90,000 are unrented at any moment; each reports position and
battery every 10 seconds while awake. Riders start 1.4 million trips a day,
heavily concentrated: 70% of trips begin between 07:30 and 09:30 or between
17:00 and 19:30, and within those windows a handful of transit stations account
for a quarter of all starts.

Two things are being asked for, and one is broken.

1. **Broken:** during the evening peak, the map in the rider app shows scooters
   that are already taken, and riders walk to them. The team's instinct is to
   make reservations synchronous and global.
2. **Asked for:** an operations feature that assigns low-battery scooters to
   field staff for collection, in batches, minimising total driving.
3. **Asked for:** the ability to lose an entire availability zone in a city
   without that city going dark, while the trip ledger stays correct.

Give the design. Derive your figures, state your assumptions, and be explicit
about which data is durable and which is not.

## Rubric

### 1. Separating the firehose from the decisions

- **0** — One store and one path for everything.
- **1** — Notes that positions are high volume without changing how they are stored.
- **2** — Derives the position write rate from 90,000 idle scooters at a 10-second interval (and states what the ridden ones add), sizes the current-position working set, and argues explicitly that positions need not be durable while trip records must be.
- **3** — Also states what is lost by that choice and why it is acceptable — the worst case after a process restart, and what the operations feature needs that a volatile store does not provide.

### 2. The stale-map problem

- **0** — Adopts global synchronous reservations.
- **1** — Shortens the map refresh interval and stops.
- **2** — Identifies that the map is a cached read of a fast-changing set and that the real requirement is a short-lived hold at the moment of unlock, scoped to one scooter — not a global reservation — and says where that hold lives and how it expires.
- **3** — Also quantifies the window: how stale the map can be at a given refresh rate and trip-start rate in a dense cell, what proportion of walks that implies, and the trade between refresh cost and wasted walks.

### 3. Geospatial indexing under extreme density

- **0** — A single global grid, or no index.
- **1** — Proposes cells without addressing density or sharding.
- **2** — Uses a cell index with queries reading the surrounding cells, proposes variable resolution for the station hotspots, and shards by city so one market's peak is contained.
- **3** — Also says what happens at the boundary — a query whose neighbours cross a shard, or a city boundary — and gives the cell-size reasoning rather than a number with no derivation.

### 4. Batched collection assignment

- **0** — Assigns scooters to staff one at a time, greedily.
- **1** — Batches without an objective.
- **2** — States the objective (total driving time), the batch window or schedule, and the constraints — vehicle capacity, shift length, battery threshold — and notes that this is an offline problem with a far looser latency budget than rider matching.
- **3** — Also says what makes this problem easier than rider matching and uses that to justify different machinery, rather than reusing the matcher because it exists.

### 5. Losing a zone without losing the city or the ledger

- **0** — No failure design.
- **1** — Replicates everything synchronously and claims availability.
- **2** — Treats the two data classes differently: positions replicated for availability and allowed to be lossy, trip and ledger state written durably with a stated consistency model, and says what rider-visible behaviour degrades during the failure.
- **3** — Also names what cannot be preserved — in-flight unlocks, the map's freshness, the collection schedule — and gives the recovery sequence and the signal that the zone is healthy enough to take traffic again.

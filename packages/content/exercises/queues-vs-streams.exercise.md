## Prompt

You own the asynchronous backbone of a food-delivery platform. Today everything
is one RabbitMQ exchange with eleven queues wired to it by hand, and every new
consumer means a change to the publisher. Five things happen in the system:

- **Order placed** — 1,200 a minute at peak. Four consumers care today:
  restaurant dispatch, the courier matcher, the customer's order-tracking view,
  and the finance ledger. The data team has asked for a fifth.
- **Courier location ping** — every courier reports every 4 seconds; 9,000
  couriers on shift at peak, so about 2,250 pings a second. The map view needs
  the latest position. The ETA model wants the last 30 minutes of movement.
  Nobody wants a ping from yesterday.
- **Send order confirmation** — one SMS per order, through a vendor that
  returns a 503 for about 1 in 400 requests and occasionally hangs for 30
  seconds.
- **Restaurant menu updated** — about 400 a minute. The search index, the
  customer app's cache, and the pricing service all need the change.
- **Nightly payout run** — at 02:00, 18,000 restaurant payouts are computed and
  each one must be executed exactly once. A duplicate payout is recovered by a
  phone call to a restaurant owner.

Decide, for each of the five, whether it belongs on a queue or on a stream, and
say what the retention setting should be and why. Then state what breaks, and
how you would notice, if you got each decision backwards.

State your assumptions before you design. If you need a number the prompt does
not give you, derive it and show the derivation.

## Rubric

### 1. Applying the work-or-fact test

- **0** — Chooses by product or by habit, or puts everything in one family.
- **1** — Varies by item but justifies it only as "this one is bigger" or "this one is important".
- **2** — Classifies each of the five by what the message *is*: order placed, location ping and menu updated are facts with multiple interested parties; confirmation and payout are jobs with one correct number of executions.
- **3** — Also names the item where the test is least comfortable and says why — a location ping is a fact, but it is a fact with a shelf life of seconds, which pushes its retention and its storage decision away from the other two.

### 2. Fan-out, and the cost of getting it wrong

- **0** — Does not address how multiple consumers of one message are served.
- **1** — Notes that several services want "order placed" without saying what the current exchange-and-queue arrangement costs.
- **2** — States that a stream lets the fifth consumer arrive without the publisher changing, and that the present design couples the publisher to the consumer list, which is the problem the prompt actually describes.
- **3** — Also quantifies the alternative honestly: a fan-out exchange does deliver copies, so the argument for a stream here rests on replay and on the new consumer reading history, not on fan-out alone.

### 3. Retention chosen per topic, with a reason

- **0** — One retention number for everything, or none given.
- **1** — Gives numbers without connecting them to a use.
- **2** — Ties each retention to something concrete: seven days on orders so a rebuilt projection can be replayed; minutes to an hour on location pings because the ETA model wants 30 minutes and nobody wants yesterday; compaction or a short window on menu updates because only the current menu matters.
- **3** — Also prices the choice: 2,250 pings a second at a stated bytes-per-ping, multiplied by the retention window, as a storage figure the reader can check.

### 4. The exactly-once payout

- **0** — Claims the broker can deliver exactly once, or does not address duplication.
- **1** — Notices the risk and proposes "a queue with retries" without saying what stops a duplicate.
- **2** — States that no broker in either family prevents a duplicate delivery, and puts the protection in the consumer: a payout keyed by (restaurant, date) that a second attempt finds already present.
- **3** — Also separates the two failures — a duplicate payout and a missing payout — says which the design chooses to risk, and names the reconciliation that would catch the other.

### 5. The recommendation and its failure modes

- **0** — No clear per-item recommendation.
- **1** — Lists five choices with no account of what going wrong looks like.
- **2** — Gives the five decisions compactly and, for each, the symptom of the opposite choice — a third of orders silently unprocessed, a payout run that stalls behind one failing restaurant, a location topic that fills the disk.
- **3** — Also names the monitoring signal for each symptom (consumer lag per group, queue depth, dead-letter depth, broker disk headroom) so the failure is detected rather than reported by a customer.

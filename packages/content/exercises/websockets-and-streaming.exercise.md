## Prompt

A collaborative document editor currently polls every 3 seconds for changes.
With 40,000 daily active users this is acceptable; a new enterprise customer
wants sub-second cursor and edit propagation for documents with up to 50
simultaneous editors.

The product has four live surfaces, and the team wants one answer for all of
them:

- an unread notification badge, which changes a few times a day per user;
- an activity feed, which must not lose entries;
- cursor positions, at roughly 10 updates per second per active editor;
- document edits, which must be applied exactly once and in order.

Current deployments are every weekday afternoon, rolling, across 8 instances
behind one layer 7 balancer.

Design the change. Cover, in this order: what transport each surface gets and
why, what the connection load does to capacity and deployment, how clients
reconnect, and what each surface does about the gap while a client was
disconnected.

State your assumptions before designing anything. If you need a number the
prompt does not give you, derive it and show the derivation.

## Rubric

### 1. Transport per surface

- **0** — One transport for all four, chosen without reference to their requirements.
- **1** — Separates the real-time surfaces from the rest without justifying the split.
- **2** — Assigns each surface by its requirement — direction, frequency and tolerance for loss — and explicitly keeps the badge on a poll rather than adding it to the stream.
- **3** — Also states what would change the answer for each surface, and resists collapsing them onto one transport while acknowledging why that is tempting.

### 2. Connection load and capacity

- **0** — No capacity analysis.
- **1** — Notes connections will increase.
- **2** — Derives concurrent connections from the user numbers and stated assumptions, recognises that capacity is now bounded by connections held rather than requests per second, and accounts for the balancer holding one connection per side.
- **3** — Also derives the cursor message rate (50 editors at 10 updates per second is 500 messages per second per document, each fanned out to 49 others) and addresses it, for example by coalescing cursor updates on a tick rather than forwarding each one.

### 3. Deployment

- **0** — Keeps the current deploy process unchanged.
- **1** — Notes connections will drop.
- **2** — Recognises that draining does not apply to long-lived connections, that a rolling deploy across 8 instances produces 8 reconnection waves, and changes the process accordingly.
- **3** — Also derives the reconnect rate per wave from the connection count, and proposes something concrete to spread it — staggering, a server-sent close with a jitter hint, or a longer pause between instances — with the number it is designed to hold.

### 4. Reconnection

- **0** — Treats disconnection as exceptional.
- **1** — Adds retries.
- **2** — Specifies backoff with randomness, says why the randomness is the part that matters, and gives a cap and a user-visible state while disconnected.
- **3** — Also distinguishes the client's view (is my work safe?) from the server's (can I absorb this?), and says what the editor does with edits made while offline.

### 5. The gap

- **0** — Does not address what was missed.
- **1** — Says the client will re-fetch.
- **2** — Handles each surface by what its data is: cursors skipped, feed entries and edits replayed from a position the client reports, edits applied exactly once and in order.
- **3** — Also bounds the replay and says what happens past that bound — a full re-fetch of current state — and derives the bound from a stated assumption about how long a client might be away.

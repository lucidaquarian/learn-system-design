## Prompt

A mobile app calls your API from four continents. The API is served from one
region, `us-east`, behind a TLS-terminating load balancer. Median round trip
time from the app to that region is 30 ms in North America, 95 ms in Europe,
160 ms in South-East Asia and 220 ms in South America.

A cold app launch makes 7 API calls before the first screen can render. The
current client library opens a new HTTPS connection per call, negotiates
TLS 1.2, and does not use session resumption. Server-side handler time is 6 ms
at p50 and 25 ms at p95 for every one of those calls. Support reports that the
app "takes about four seconds to open" in São Paulo and "feels instant" in New
York; the server dashboards show nothing unusual anywhere.

Design the fix. Cover, in this order: a derivation of where the São Paulo time
actually goes, the changes you would make to the client, the changes you would
make to the serving path, and how you would prove afterwards that the right
thing changed.

State your assumptions before designing anything. If you need a number the
prompt does not give you, derive it and show the derivation.

## Rubric

### 1. Deriving where the time goes

- **0** — Treats the four seconds as unexplained, or blames server performance against the evidence.
- **1** — Identifies handshakes as the cause without arithmetic.
- **2** — Counts the round trips per call for TLS 1.2 over TCP (one for TCP, two for TLS, so three before data), multiplies by 7 calls and 220 ms, and compares that figure with the 42 ms of handler time.
- **3** — Also separates what is serial from what is not, states which calls could overlap, and reconciles the derived number with the reported four seconds rather than leaving a gap unexplained.

### 2. Client-side changes

- **0** — No client change, or one with no stated effect.
- **1** — Proposes connection reuse without saying what it saves.
- **2** — Specifies a connection pool with keep-alive and TLS 1.3, quantifies the saving (handshakes paid once rather than seven times), and names where in the client this is configured.
- **3** — Also addresses resumption for the genuinely cold launch, says which of the 7 calls may safely use early data and which may not, and considers whether any of the 7 calls can be removed or combined rather than made faster.

### 3. Serving-path changes

- **0** — No change, or "add more servers".
- **1** — Suggests a CDN or edge presence without saying what it does for a dynamic API call.
- **2** — Terminates TLS at an edge location near the user so the expensive handshakes happen over a short round trip, and keeps a warm connection from edge to origin, with the remaining origin latency acknowledged.
- **3** — Also weighs the alternative of a second serving region against its cost and its data-consistency consequences, and says which to do first and why.

### 4. Understanding the transport trade

- **0** — Does not engage with transport choice.
- **1** — Mentions HTTP/3 as generally faster.
- **2** — States what QUIC changes — one round trip for a cold connection and per-stream loss recovery — and why that matters most on a lossy mobile network.
- **3** — Also names the cost: some networks block the UDP port, so a fallback path to HTTP/2 over TCP must exist and be tested, and the client must not be slower when it falls back.

### 5. Proving it worked

- **0** — No measurement, or server-side latency only.
- **1** — Adds client-side timing without breaking it down.
- **2** — Measures time to first byte from the client, split by region and by connection state (new versus reused), and sets a target for each.
- **3** — Also instruments the handshake itself — connection reuse rate, resumption rate, negotiated TLS version and protocol — so the next regression is visible as a ratio rather than inferred from a latency graph.

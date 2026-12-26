## Prompt

Size a link-shortening service, end to end, before anything is built.

What you are told: it will be offered to the public and free; the team expects
it to be used mostly by marketing tools that generate links in bulk; links never
expire unless the owner deletes them; and the product owner wants the redirect
to feel instant anywhere in the world.

What you are not told is everything else. Choose your own assumptions for how
many links are created per day, how many times an average link is followed, how
long a stored record is, and what the daily traffic shape looks like. State each
one before you use it.

Produce, with the arithmetic shown:

1. Creation rate and redirect rate, as a daily figure, an average per second,
   and a peak per second. Say where your peak multiple comes from.
2. Storage after one year and after five, including replication, indexes, and
   anything else a real deployment would store. Say explicitly what your figure
   excludes.
3. The read-to-write ratio, and one concrete design consequence you draw from
   it.
4. A sanity check: compare at least one of your figures to a system whose scale
   you already know, and say whether the comparison makes you believe your own
   answer.

Then answer the two questions that make this an estimate rather than a
calculation. Which single assumption is your answer most sensitive to, and what
would you do differently if it were ten times larger? And which assumption could
be ten times wrong without changing anything you would build?

## Rubric

### 1. Assumptions stated before use

- **0** — Produces numbers with no stated assumptions, or asks for more information instead of estimating.
- **1** — States some assumptions, but others appear mid-calculation without being declared.
- **2** — Lists every input before any arithmetic, with a one-line justification for each, and flags which are guesses rather than knowledge.
- **3** — Also notices the assumption the prompt plants — that traffic comes mostly from bulk-generating tools — and reasons about what it implies for the shape of creation traffic and the distribution of redirects per link.

### 2. Rates: per day, per second, and peak

- **0** — No per-second figures, or per-second figures that are not derived from the daily ones.
- **1** — Converts to per-second but uses the average as the number to size against, or asserts a peak multiple with no reasoning.
- **2** — Gives daily, average per-second and peak per-second for both creation and redirects, rounds to one significant figure, and justifies the peak multiple from the traffic shape assumed.
- **3** — Also distinguishes the bulk-creation burst pattern from the redirect pattern and applies different multiples to each, rather than one multiplier for the whole system.

### 3. Storage sizing

- **0** — No storage figure, or one derived only from record count times a guessed size.
- **1** — Computes bytes times records but omits replication, indexes or growth over time.
- **2** — Includes record size, replication factor, at least one index, and a figure at both one and five years, and states what the number excludes.
- **3** — Also addresses the retention question the prompt deliberately leaves open — links that never expire — and says what the absence of a retention policy does to the five-year figure and to the cost of being wrong about it.

### 4. Reading the result

- **0** — Presents figures without drawing any conclusion from them.
- **1** — Notes that reads dominate writes without saying what follows from it.
- **2** — Derives the read-to-write ratio, names a concrete consequence (caching the hot links, read replicas, a key-value store rather than a relational one), and performs a magnitude sanity check against a known system.
- **3** — Also identifies which parts of the design the estimate does **not** decide, and names a figure that would have to change by an order of magnitude before the design would.

### 5. Sensitivity and communication

- **0** — Does not address sensitivity, or presents the estimate as a single confident number.
- **1** — Names a sensitive assumption without saying what a tenfold error would change.
- **2** — Identifies the most sensitive assumption, says concretely what would be built differently if it were ten times larger, and names an assumption that could be badly wrong without mattering.
- **3** — Also presents the whole thing in a form someone else can audit: the assumptions, the arithmetic, and the conclusion separable from each other, so a reader who disagrees with one input can recompute rather than restart.

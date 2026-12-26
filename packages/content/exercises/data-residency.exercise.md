## Prompt

A recruitment platform runs entirely in one United States region. It has
41,000 employer customers and 6.2 million candidate profiles.

Two things have changed.

- Three enterprise customers in Germany, together worth 18 percent of
  revenue, now require that candidate personal data be stored and processed
  within the European Union, and have asked who can be compelled to hand it
  over.
- A regulator has begun enforcing erasure requests with a 30-day deadline.
  The platform receives roughly 900 a month today.

The current system has: one PostgreSQL cluster; one search cluster indexing
candidate names, skills and employment history; a data warehouse rebuilt
nightly from change data capture; a recommendation model trained weekly on
the full candidate table; centralised application logs with 400-day
retention; and daily database backups retained for 7 years, immutable by
policy.

Design the target state and the order of work. State your assumptions, and
derive any number your argument depends on that the prompt does not supply.

## Rubric

### 1. Classification before architecture

- **0** — Proposes an EU region without identifying what must go in it.
- **1** — Identifies candidate profiles as regulated, with no treatment of derived copies.
- **2** — Classifies in bands: the identified personal data, the derived copies that still identify someone (search index, warehouse, model training data, logs), and the genuinely global remainder — and says where the classification is recorded so that it stays true.
- **3** — Also distinguishes residency from sovereignty, answers the "who can be compelled" question directly, and says what the answer implies for the choice of operator.

### 2. Partitioning, and the global lookup

- **0** — Replicates everything to both regions.
- **1** — Proposes an EU stack without saying how a request reaches the right one.
- **2** — A stack per region holding the in-region data, plus a minimal globally available account-to-region lookup, with the reasoning for why that one table is replicated and nothing else is.
- **3** — Also derives the consistency and failure requirements of the lookup, and says what happens to a request that arrives in the wrong region or finds no entry.

### 3. What happens to the global features

- **0** — Keeps the global search index and model unchanged.
- **1** — Notes that search and the model are affected, without resolving it.
- **2** — Gives a concrete answer for each: per-region search with cross-region behaviour stated explicitly, warehouse aggregation that exports only non-identifying aggregates, and a position on whether the model is trained per region or on data that cannot identify anyone.
- **3** — Also states the product consequences honestly — which queries get slower or narrower, which reports become unavailable — and what is told to the customers who notice.

### 4. Erasure within 30 days

- **0** — Deletes the primary rows only.
- **1** — Lists the derived stores but has no answer for the 7-year immutable backups.
- **2** — Covers every copy including the search index, warehouse, model artifacts and logs, and gives a defensible answer for the backups — crypto-shredding, or a documented and justified alternative — with the key hierarchy that approach requires.
- **3** — Also sizes the work against 900 requests a month, says what is automated and what is not, and addresses the 400-day log retention as a design change rather than a search problem.

### 5. The next jurisdiction

- **0** — Builds a two-region design with the EU special-cased.
- **1** — Notes that more regions may come, without designing for it.
- **2** — Makes region a parameter throughout — routing, stacks, pipelines, classification — so that a third region is deployment and configuration, and names what in the current codebase would resist that.
- **3** — Also identifies which obligations configuration cannot satisfy, such as requirements about who operates the hardware or where staff are located, and says how the design would accommodate one of those if it arrived.

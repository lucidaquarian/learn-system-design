## Prompt

A media production company wants an internal file service for 14 studios.
The corpus is unlike a consumer one: 3 PB today, growing 40 TB a week; the
median object is 85 MB and the mean is 1.2 GB, because the working files are
video. Editors on site need to open a 40 GB project file quickly; everyone else
accesses the same material rarely, and after a project ships it is almost never
read again but must be kept for ten years under contract.

Three stated problems.

1. Editors in two studios routinely work on the same footage. Today each studio
   holds its own copy, and nobody can say how much of the 3 PB is duplicated.
2. Uploads from location shoots run over poor connections and frequently fail;
   people restart them from the beginning, sometimes repeatedly, and a shoot's
   rushes can take two days to land.
3. Last year a storage node failed during a rebuild and two project archives
   were found to be unreadable — the corruption had been there for months and
   nothing had noticed.

Design the service. Derive the figures you need, state your assumptions, and be
explicit about which data is stored which way.

## Rubric

### 1. Sizing both planes from this corpus

- **0** — No arithmetic.
- **1** — Reports the 3 PB total and the growth rate.
- **2** — Derives object count from the size distribution, derives the metadata volume from it, notices that this corpus has few very large objects rather than many small ones, and draws the consequence: metadata is small here and the per-object overheads that dominate a consumer design do not.
- **3** — Also derives the ten-year storage trajectory under the stated growth, and uses the read pattern (hot during a project, near-zero after) to argue for a tiering policy with stated thresholds rather than one storage class.

### 2. Chunking, resumption and the location-shoot problem

- **0** — Suggests a better connection.
- **1** — Adds retries to the upload.
- **2** — Chunks objects, resumes at the chunk boundary, transfers chunks in parallel, and states a chunk size with reasoning for this size distribution rather than copying a consumer default.
- **3** — Also commits metadata only after all chunks land, says what a partially uploaded object looks like to other users (nothing), and handles the orphan chunks that failed uploads leave behind, with a grace period justified against how long a shoot upload legitimately takes.

### 3. The duplication question

- **0** — Asserts a deduplication ratio.
- **1** — Proposes content addressing with no analysis.
- **2** — Uses content-addressed chunks, explains that the saving depends on the corpus and proposes a way to measure it on this one before committing, and notes that deduplication here is within one company so the privacy objection that applies to consumer products does not.
- **3** — Also addresses what content addressing changes operationally: deletion becomes a reference count, a chunk is shared across studios and projects, and a ten-year retention obligation interacts with deleting a project whose chunks another project still references.

### 4. Durability, and the silent corruption

- **0** — Three copies, with no further analysis.
- **1** — Mentions erasure coding without costs.
- **2** — Replicates hot project data and erasure-codes cold archives, gives the storage multiplier for each, spreads fragments across independent failure domains, and justifies the split from this corpus's access pattern.
- **3** — Also names continuous background scrubbing with repair as the answer to the corruption incident, explains why a durability claim is meaningless without verification, and says what the detection latency should be and how it is monitored.

### 5. Making a 40 GB project file fast on site

- **0** — No treatment of local performance.
- **1** — Suggests caching with no mechanism.
- **2** — Recognises that a wide-area read of 40 GB cannot be made interactive by the storage design alone, and proposes something concrete — a studio-local cache or replica of the active project's chunks, warmed from the project's metadata — with the trade-off stated.
- **3** — Also handles the consequence: two studios with local copies of the same chunks, what happens when both write, and how the cache is invalidated or reconciled — rather than introducing a second copy and leaving its consistency unstated.

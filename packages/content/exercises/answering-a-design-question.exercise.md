## Prompt

You have thirty-five minutes and a whiteboard. The question is:

> Design the system that powers "people who viewed this also viewed" on a large
> retail site.

You are given exactly three facts and nothing else. The catalogue holds 40
million items. The site serves 900 million page views a day, of which about 60%
are item pages. The product manager in the room says the panel "should feel
instant and should not show nonsense".

Do not design the system. Produce the **first eight minutes** of the answer as
you would actually give it, in writing:

1. The functional and non-functional requirement lists you would put on the
   board, marking which entries are assumptions you are proposing rather than
   facts you were given.
2. The two or three figures you would derive, with the arithmetic shown and the
   consequence stated for each. Round hard and say what you rounded.
3. The scope cuts you would announce, and the one sentence you would use to
   announce them.
4. One sentence naming the mechanism you intend to deep-dive and why that one.

Then answer two follow-ups.

- The person asking says: "assume the panel must reflect a view from ten seconds
  ago." Write the exchange you would have, in no more than four sentences.
- Name the phase you expect to be most tempted to overstay in on this particular
  question, the symptom you would notice, and what you would do about it.

## Rubric

### 1. The two requirement lists

- **0** — One undifferentiated list, or features only.
- **1** — Both lists present, but the non-functional entries are unquantified ("fast", "reliable").
- **2** — Non-functional entries carry numbers or explicit ranges for latency, scale, staleness tolerance and availability, and assumptions are visibly marked as proposals rather than given facts.
- **3** — Also states which single entry is the one the architecture turns on — here the staleness tolerance or the read-write ratio — and says what would change if it moved by an order of magnitude.

### 2. Estimation under restraint

- **0** — No numbers, or numbers with no arithmetic.
- **1** — Derives a request rate but stops there, or computes figures no decision uses.
- **2** — Derives item-page views per second from the 900 million and 60% given, converts to a peak with a stated peak-to-average factor, and sizes the co-view data for 40 million items — each with a consequence attached in the same breath.
- **3** — Also notices that the co-view relation is read-dominated and offline-computable, and uses the read-write ratio to rule out serving it from a live transactional store before any design is drawn.

### 3. Scope cuts that are scope rather than refusal

- **0** — No cuts, or cuts that remove the core mechanism (the retrieval or ranking of co-views).
- **1** — Cuts named as a list with no reasoning and no offer to redirect.
- **2** — Cuts adjacent systems — the recommendation model's training, the checkout path, personalisation, experimentation — in one sentence that proves they are understood and invites the person asking to swap one back in.
- **3** — Also distinguishes a cut made for time from a cut made because the system genuinely belongs to another team, and says which is which.

### 4. Handling the ten-second staleness instruction

- **0** — Accepts or rejects it with no reasoning, or redesigns from scratch.
- **1** — Accepts it and notes that it is harder, without naming what it changes.
- **2** — Identifies that it converts an offline batch computation into a streaming one, names the criterion behind the disagreement — whether co-view counts are a freshness problem or a volume problem — and asks which is the requirement rather than arguing the option.
- **3** — Also offers a cheaper reading that satisfies the stated intent, such as freshness on the viewed item's panel but not on the counts behind it, and says what the person asking would be giving up by accepting it.

### 5. Self-diagnosis

- **0** — Names no phase, or names one with no symptom.
- **1** — Names a plausible phase with a generic symptom.
- **2** — Names a phase, a specific symptom in the terms of this question — for instance, deep-diving the ranking model rather than the serving path — and the corrective action.
- **3** — Also states the general test behind the symptom: that material no later phase will consume is the signal, whichever phase produced it.

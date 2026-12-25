## Prompt

Below is the full text of a postmortem as it was circulated. Rewrite it.

> **Incident 4471 — Checkout degradation**
>
> **Summary.** On Tuesday the checkout service degraded. Error rates were
> elevated for a period. The root cause was human error: an engineer deployed a
> change to the pricing service without adequate testing. The on-call engineer
> should have noticed the alert sooner. Once the team was aware, they responded
> quickly and the issue was resolved.
>
> **Timeline.** 14:32 — alert fired. 14:50 — team began investigating. 15:20 —
> issue resolved.
>
> **Impact.** Error rate reached 46%. p99 latency climbed to 8s.
>
> **Action items.** Improve testing of pricing changes (Pricing team, Q3).
> Review on-call responsiveness (Engineering, ongoing). Consider better
> monitoring (Platform, TBD).

You may invent the facts you need, as long as what you invent is plausible and
you are explicit that you are inventing it — the point of the exercise is the
shape of the document, not the incident.

Produce: the rewritten postmortem; a short note listing each change you made
and what it buys the reader; and an answer to this question — what would you
change about how your team runs reviews so that the original draft is not
produced again?

## Rubric

### 1. Removing blame without removing facts

- **0** — Keeps "human error" as the root cause, or removes it and replaces it with nothing.
- **1** — Deletes the blaming sentences but leaves the account vaguer than it was.
- **2** — Replaces "human error" with the mechanism, and shows the work by asking why the action made sense at the time: what the engineer could see, what the tooling offered, what the change appeared to do. The rewrite is more specific than the original, not less.
- **3** — Also states explicitly that a human error is the question rather than the answer, and makes the point that the reviewing team can only change how far a mistake travels, not the rate at which mistakes are made.

### 2. Rewriting the five sections

- **0** — Reorganises the headings without changing the content.
- **1** — Improves some sections but leaves impact in internal metrics, or leaves the timeline as three timestamps.
- **2** — Impact is restated in customer-visible terms with the normal value beside the incident value; the timeline starts where the graphs say it started rather than where the alert fired, with a source for each figure; the root cause is a followable chain; and contributing factors appear as a section of their own, which the original lacks entirely.
- **3** — Also identifies the time to detect hidden in the original timeline as a number worth attacking in its own right, and notes that the richest section is contributing factors because the trigger is a one-off while those conditions are standing.

### 3. Converting the counterfactuals

- **0** — Leaves "should have noticed" or adds new counterfactuals of the same kind.
- **1** — Removes the counterfactual sentences without replacing them.
- **2** — Converts each one into a statement of what did happen, why it made sense given what was visible, and the change that follows — and can explain why the counterfactual form contains no information, because the alternative never ran.
- **3** — Also catches the subtler counterfactuals in the original, including the self-congratulatory "responded quickly", which is an unexamined judgement about an alternative in which they responded slowly, and applies the same conversion to it.

### 4. Action items that can close

- **0** — Keeps the three original actions, or reformats them without changing their substance.
- **1** — Adds owners and dates but keeps goals that cannot be verified, such as "improve testing".
- **2** — Every action has a named person, a real date, and a definition of done a third party could check, and each is placed in the team's normal backlog rather than only in the document. The set is smaller than twenty and ranked by how much of the next incident it prevents.
- **3** — Also proposes the review discipline that makes the list mean something — a monthly pass in which each open action is closed, re-owned, or deleted with a reason — and defends deleting one honestly as a better outcome than carrying it for a year.

### 5. Writing for the absent reader, and fixing the process

- **0** — Does not address the audience, or answers only the rewrite and not the process question.
- **1** — Mentions clarity in general terms without concrete changes to the document.
- **2** — Names the audience as somebody on another team months later, and shows it in the rewrite: expanded names, normal values beside incident values, a sketch of the part of the system involved, and what was believed at each point rather than only what was true.
- **3** — Also answers the process question with something structural rather than exhortation — a template with a contributing-factors section the author must fill, a reviewer whose job is to find counterfactuals before publication, or a check that every action has an owner and a verifiable definition of done — and says how they would tell, a quarter later, whether it worked.

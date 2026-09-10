import { describe, expect, it } from 'vitest';
import { parseExercise } from '../exercise';

const validExercise = `## Prompt

You run a photo service with 40 million daily active users. The product team
wants an "on this day" feature that shows every photo taken on the same
calendar date in previous years. Design it.

State your assumptions about read and write volume before you design anything.

## Rubric

### 1. Requirements and assumptions
- **0** — No requirements stated; jumps straight to boxes and arrows.
- **1** — Lists features but no numbers, or numbers with no reasoning behind them.
- **2** — States read/write volume and latency targets with a stated basis.
- **3** — Also names what is explicitly out of scope and why that narrows the design.

### 2. Data model and access pattern
- **0** — No data model, or one that cannot answer the query being asked.
- **1** — A model that works but requires a full scan for the main query.
- **2** — A model with a partition key chosen to serve the main query directly.
- **3** — Also handles the skew case where one user has orders of magnitude more photos.

### 3. Estimation
- **0** — No estimation attempted.
- **1** — Arithmetic present but the units or magnitudes are wrong.
- **2** — Storage and QPS estimated correctly to within an order of magnitude.
- **3** — Also identifies which estimate the design is most sensitive to.

### 4. Failure handling
- **0** — Failure is not considered.
- **1** — Mentions retries without discussing what they cost.
- **2** — Names the dominant failure mode and a specific mitigation for it.
- **3** — Also explains what the user sees during that failure, not just the system.

### 5. Communication
- **0** — Unstructured; a reader cannot follow the design.
- **1** — Follows a structure but buries the key decision.
- **2** — Leads with the decision and supports it with the reasoning.
- **3** — Also states the strongest argument against the chosen approach.
`;

describe('parseExercise', () => {
  it('extracts the prompt and all five rubric criteria', () => {
    const exercise = parseExercise(validExercise);
    expect(exercise.prompt).toContain('40 million daily active users');
    expect(exercise.rubric).toHaveLength(5);
    expect(exercise.rubric[0]?.name).toBe('Requirements and assumptions');
    expect(exercise.rubric[0]?.levels[3]).toContain('out of scope');
  });

  it('strips the numeric prefix from criterion headings', () => {
    const exercise = parseExercise(validExercise);
    for (const criterion of exercise.rubric) {
      expect(criterion.name).not.toMatch(/^\d/);
    }
  });

  it('rejects an exercise with no prompt section', () => {
    expect(() => parseExercise(validExercise.replace('## Prompt', '## Intro'))).toThrow(
      /missing a "## Prompt" section/,
    );
  });

  it('rejects a rubric with the wrong number of criteria', () => {
    const fourCriteria = validExercise.replace(/### 5\. Communication[\s\S]*$/, '');
    expect(() => parseExercise(fourCriteria)).toThrow();
  });

  it('rejects a criterion missing a level', () => {
    const missingLevel = validExercise.replace(
      '- **2** — Storage and QPS estimated correctly to within an order of magnitude.\n',
      '',
    );
    expect(() => parseExercise(missingLevel)).toThrow(/missing a level 2 description/);
  });

  it('accepts colon and hyphen separators as well as em dashes', () => {
    const mixed = validExercise
      .replace('- **0** — No estimation attempted.', '- **0**: No estimation attempted.')
      .replace(
        '- **1** — Arithmetic present but the units or magnitudes are wrong.',
        '- **1** - Arithmetic present but the units or magnitudes are wrong.',
      );
    expect(parseExercise(mixed).rubric).toHaveLength(5);
  });
});

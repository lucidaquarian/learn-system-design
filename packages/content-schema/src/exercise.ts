import { z } from 'zod';

export const RUBRIC_CRITERIA_COUNT = 5;
export const RUBRIC_LEVELS = [0, 1, 2, 3] as const;

export const rubricCriterionSchema = z
  .object({
    name: z.string().min(3).max(120),
    levels: z
      .object({
        0: z.string().min(10),
        1: z.string().min(10),
        2: z.string().min(10),
        3: z.string().min(10),
      })
      .strict(),
  })
  .strict();

export const exerciseSchema = z
  .object({
    prompt: z.string().min(120),
    rubric: z.array(rubricCriterionSchema).length(RUBRIC_CRITERIA_COUNT),
  })
  .strict();

export type RubricCriterion = z.infer<typeof rubricCriterionSchema>;
export type Exercise = z.infer<typeof exerciseSchema>;

/** Splits markdown into its level-2 sections, keyed by lowercased heading. */
function splitSections(markdown: string): Map<string, string> {
  const sections = new Map<string, string>();
  for (const part of markdown.split(/^##[ \t]+/m).slice(1)) {
    const newline = part.indexOf('\n');
    const heading = (newline === -1 ? part : part.slice(0, newline)).trim().toLowerCase();
    sections.set(heading, newline === -1 ? '' : part.slice(newline + 1));
  }
  return sections;
}

/**
 * Parses the exercise markdown contract:
 *
 *   ## Prompt
 *   <free prose>
 *   ## Rubric
 *   ### <criterion name>
 *   - **0** — <description>   (through 3)
 *
 * Returns structured data so both `pnpm validate` and the web app's grading
 * stub read the rubric the same way instead of each re-parsing markdown.
 */
export function parseExercise(markdown: string): Exercise {
  const sections = splitSections(markdown);

  const promptBody = sections.get('prompt');
  if (promptBody === undefined) throw new Error('exercise is missing a "## Prompt" section');

  const rubricBody = sections.get('rubric');
  if (rubricBody === undefined) throw new Error('exercise is missing a "## Rubric" section');

  const blocks = rubricBody
    .split(/^###\s+/m)
    .slice(1)
    .map((block) => block.trimEnd());

  const rubric: RubricCriterion[] = blocks.map((block, index) => {
    const [headingLine = '', ...rest] = block.split('\n');
    const name = headingLine.replace(/^\d+[.)]\s*/, '').trim();
    const body = rest.join('\n');

    const levels: Record<string, string> = {};
    for (const level of RUBRIC_LEVELS) {
      // Accepts "- **0** — text", "- **0**: text", "- **0** - text"
      const re = new RegExp(`^[-*]\\s+\\*\\*${level}\\*\\*\\s*[—:-]\\s*(.+)$`, 'm');
      const found = body.match(re);
      if (!found?.[1]) {
        throw new Error(
          `rubric criterion ${index + 1} ("${name || 'unnamed'}") is missing a level ${level} description`,
        );
      }
      levels[String(level)] = found[1].trim();
    }
    return { name, levels: levels as RubricCriterion['levels'] };
  });

  return exerciseSchema.parse({ prompt: promptBody.trim(), rubric });
}

export const MAX_RUBRIC_SCORE = RUBRIC_CRITERIA_COUNT * 3;

import { z } from 'zod';
import { WIDGET_IDS } from './widgets';

export const LAYERS = ['foundations', 'core', 'depth'] as const;
export const TRACKS = ['foundations', 'core', 'staff'] as const;

export const layerSchema = z.enum(LAYERS);
export const trackSchema = z.enum(TRACKS);

export type Layer = z.infer<typeof layerSchema>;
export type Track = z.infer<typeof trackSchema>;

/** Lowercase, hyphenated, no leading/trailing hyphen. Used for lesson and module ids. */
export const slugSchema = z
  .string()
  .min(2)
  .max(64)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'must be lowercase-hyphenated');

export const widgetIdSchema = z.enum(WIDGET_IDS);

export const lessonFrontmatterSchema = z
  .object({
    slug: slugSchema,
    title: z.string().min(3).max(120),
    module: slugSchema,
    order: z.number().int().min(1),
    layer: layerSchema,
    tracks: z.array(trackSchema).min(1),
    duration_minutes: z.number().int().min(3).max(40),
    prerequisites: z.array(slugSchema).default([]),
    go_deeper: z.array(slugSchema).default([]),
    video: slugSchema,
    widgets: z.array(widgetIdSchema).default([]),
    quiz: z.string().regex(/\.quiz\.json$/, 'must end in .quiz.json'),
    exercise: z
      .string()
      .regex(/\.exercise\.md$/, 'must end in .exercise.md')
      .optional(),
    glossary_terms: z.array(z.string().min(2)).default([]),
    summary: z.string().min(40).max(600),
  })
  .strict()
  .superRefine((lesson, ctx) => {
    if (lesson.video !== lesson.slug) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['video'],
        message: `composition id must equal the slug (expected "${lesson.slug}")`,
      });
    }
    if (lesson.quiz !== `${lesson.slug}.quiz.json`) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['quiz'],
        message: `must be "${lesson.slug}.quiz.json"`,
      });
    }
    if (lesson.tracks.includes('staff') && !lesson.exercise) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['exercise'],
        message: 'lessons on the staff track require an exercise with a rubric',
      });
    }
    if (lesson.exercise && lesson.exercise !== `${lesson.slug}.exercise.md`) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['exercise'],
        message: `must be "${lesson.slug}.exercise.md"`,
      });
    }
    if (new Set(lesson.tracks).size !== lesson.tracks.length) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['tracks'], message: 'duplicate tracks' });
    }
    if (lesson.prerequisites.includes(lesson.slug)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['prerequisites'],
        message: 'a lesson cannot be its own prerequisite',
      });
    }
  });

export type LessonFrontmatter = z.infer<typeof lessonFrontmatterSchema>;

/**
 * Script length bounds from the Definition of Done. `depth` covers staff-track
 * lessons; capstones are longer still and are detected by module id.
 */
export const SCRIPT_WORD_BOUNDS: Record<Layer, { min: number; max: number }> = {
  foundations: { min: 700, max: 1200 },
  core: { min: 700, max: 1200 },
  depth: { min: 1000, max: 1800 },
};

export const CAPSTONE_WORD_BOUNDS = { min: 1000, max: 3200 };

const CAPSTONE_MODULES = new Set([
  'm9-capstones',
  // Added by the curriculum audit (D-016) after the capstone budget was set
  // in D-012, and omitted from this list at the time. Its seven lessons are
  // the same kind of artefact as m9's — requirements, estimation, high-level
  // design, deep dives, bottlenecks, evolution — and the module is titled
  // "More Capstone Designs" in modules.yaml, so the core bound of 700-1,200
  // words was holding them to a third of their peers' length.
  'm10-more-capstone-designs',
  's7-senior-capstones',
]);

export const isCapstoneModule = (moduleId: string): boolean => CAPSTONE_MODULES.has(moduleId);

export const wordBoundsFor = (lesson: Pick<LessonFrontmatter, 'layer' | 'module'>) =>
  isCapstoneModule(lesson.module) ? CAPSTONE_WORD_BOUNDS : SCRIPT_WORD_BOUNDS[lesson.layer];

/** Video length bounds in seconds, from the Definition of Done. */
export const VIDEO_SECONDS = { min: 45, max: 120 } as const;

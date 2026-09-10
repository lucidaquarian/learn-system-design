import { z } from 'zod';
import { slugSchema, trackSchema } from './lesson';

export const moduleSchema = z
  .object({
    id: slugSchema,
    title: z.string().min(3).max(120),
    order: z.number().int().min(0),
    track_default: trackSchema,
    description: z.string().min(20).max(400),
  })
  .strict();

export const modulesFileSchema = z
  .array(moduleSchema)
  .min(1)
  .superRefine((mods, ctx) => {
    const ids = mods.map((m) => m.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'duplicate module ids' });
    }
    const orders = mods.map((m) => m.order);
    if (new Set(orders).size !== orders.length) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'duplicate module orders' });
    }
  });

export type Module = z.infer<typeof moduleSchema>;

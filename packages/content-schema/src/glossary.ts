import { z } from 'zod';

/** term -> one-sentence definition. Fragments are merged by validate-content. */
export const glossaryFileSchema = z.record(z.string().min(2).max(80), z.string().min(10).max(400));

export type Glossary = z.infer<typeof glossaryFileSchema>;

/** Glossary lookups are case- and whitespace-insensitive so prose can vary. */
export const normalizeTerm = (term: string): string => term.trim().toLowerCase();

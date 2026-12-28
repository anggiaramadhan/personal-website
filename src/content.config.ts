import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const notes = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/notes' }),
  schema: z.object({
    logId: z.string(),
    title: z.string(),
    subtitle: z.string(),
    date: z.string(),
    readTime: z.string(),
    tags: z.array(z.string()),
    wavelength: z.string().default('532 nm'),
    featured: z.boolean().default(false),
  }),
});

export const collections = { notes };

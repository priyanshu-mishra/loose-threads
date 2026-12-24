import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { TOPIC_IDS } from './lib/topics.ts';

const posts = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/posts' }),
  schema: z.object({
    title: z.string().min(1),
    /** A future date holds the post back; the site rebuilds every morning, so it comes out on the day. */
    date: z.coerce.date(),
    summary: z.string().min(1),
    /** The first one gives the cloth its dye. */
    topics: z.array(z.enum(TOPIC_IDS)).min(1),
    draft: z.boolean().default(false),
    /** Numbered in this order. Cite one in the text with [@id]. */
    sources: z.array(z.object({ id: z.string().regex(/^[a-z0-9-]+$/), author: z.string(), year: z.coerce.number().int(), title: z.string(), url: z.url() })).nullish().transform((v) => v ?? []),
    /** Every change of substance after publishing, in plain words. Shown on the post and at /mends/. */
    mends: z.array(z.object({ date: z.coerce.date(), note: z.string().min(1) })).nullish().transform((v) => v ?? []),
  }),
});
export const collections = { posts };

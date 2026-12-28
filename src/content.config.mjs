import { z } from 'zod';
import { glob } from 'astro/loaders';

const pageSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  /** The page runs the vendored browser runtime through an import map. */
  playground: z.boolean().optional(),
});

const blogSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  date: z.date().optional(),
  authors: z.array(z.string()).optional(),
  // Optional explicit URL slug; otherwise derived from the filename with
  // dots normalised to hyphens (so `unitsdb-1.0.md` → `unitsdb-1-0`).
  slug: z.string().optional(),
});

// Blog slugs come from the filename with dots replaced by hyphens (or an
// explicit `slug` in frontmatter). The default glob slugifier strips dots,
// which produced confusing ids like `2025-05-21-unitsdb-20`.
function generateBlogId({ entry, data }) {
  if (typeof data.slug === 'string' && data.slug.length > 0) {
    return data.slug;
  }
  return entry
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const collections = {
  pages: {
    type: 'content_layer',
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/pages' }),
    schema: pageSchema,
  },
  blog: {
    type: 'content_layer',
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog', generateId: generateBlogId }),
    schema: blogSchema,
  },
  learn: {
    type: 'content_layer',
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/learn' }),
    schema: pageSchema,
  },
  software: {
    type: 'content_layer',
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/software' }),
    schema: pageSchema,
  },
  adopters: {
    type: 'content_layer',
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/adopters' }),
    schema: pageSchema,
  },
};

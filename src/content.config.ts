import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * 专栏：一个主题下的一组文章。
 * 对应 src/content/columns/*.md
 */
const columns = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/columns' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    order: z.number().default(99), // 数字越小越靠前
    draft: z.boolean().default(false),
  }),
});

/**
 * 文章。
 * 对应 src/content/posts/*.md
 * column 字段填专栏的文件名（不含 .md），文章就会自动归入该专栏。
 */
const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    column: z.string().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts, columns };

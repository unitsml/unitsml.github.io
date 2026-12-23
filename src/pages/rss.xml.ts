import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const posts = (await getCollection('blog'))
    .filter((post) => post.id !== 'index')
    .sort((a, b) => (b.data.date?.getTime() ?? 0) - (a.data.date?.getTime() ?? 0));

  return rss({
    title: 'UnitsML Blog',
    description: 'News and updates from the UnitsML project.',
    site: context.site ?? 'https://unitsml.org',
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description ?? '',
      pubDate: post.data.date ?? new Date(0),
      link: `/blog/${post.id}/`,
      author: post.data.authors?.join(', '),
    })),
    customData: '<language>en-us</language>',
  });
}

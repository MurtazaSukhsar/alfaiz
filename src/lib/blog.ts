// Blog posts written in the admin panel (Supabase → posts), downloaded to data/posts.json before every dev/build.
import raw from '../../data/posts.json';

import type { Post } from './post-format';
export type { Post } from './post-format';
export { formatDate, readingMinutes } from './post-format';

export const posts: Post[] = (raw as Post[]).filter((p) => p && p.slug && p.title).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
export const getPost = (slug: string) => posts.find((p) => p.slug === slug);


/** Product handles an article links to, in order of first mention. */
export function productHandlesIn(html: string): string[] {
  return [...new Set([...html.matchAll(/href="\/products\/([a-z0-9-]+)\/"/g)].map((m) => m[1]))];
}

/**
 * Articles that link to these products / collections, best match first — used to show "Buying guides" on product and
 * category pages (internal links help both the guide and the page rank). `strong` links count three times more.
 */
export function guidesFor({ strong = [], weak = [] }: { strong?: string[]; weak?: string[] }, n = 3): Post[] {
  const has = (p: Post, path: string) => p.html.includes(`href="${path}"`);
  return posts
    .map((p) => ({ p, score: strong.filter((k) => has(p, k)).length * 3 + weak.filter((k) => has(p, k)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((x) => x.p);
}

/** Cloudinary covers -> a 1200×630 social-share crop; other images unchanged. */
export const shareImage = (src: string) =>
  /res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(src) ? src.replace(/\/upload\/(?:[a-z]_[^/]*\/)?/, '/upload/f_jpg,q_80,c_fill,w_1200,h_630/') : src;

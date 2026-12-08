'use client';
// Blog posts read live from Supabase in the browser, so an article published or edited in the admin shows on the
// website without a rebuild (same 2-minute browser cache as the other live sections — see live-cache.ts).

import { live } from './live-cache';
import type { Post } from './post-format';

type Row = { slug: string; title: string; excerpt: string | null; cover: string | null; html: string | null; author: string | null; tags: string[] | null; published_at: string; updated_at: string };

const DROP = 'script,style,iframe,object,embed,form,input,button,select,textarea,link,meta,base,svg,math,video,audio,source';
const SAFE_URL = /^(https?:|mailto:|tel:|\/|#)/i;

/** The same rules as the build (scripts/lib-html.mjs → cleanPostHtml), done with the browser's own HTML parser. */
export function cleanPostHtmlClient(html: string): string {
  const doc = new DOMParser().parseFromString(`<body>${html || ''}</body>`, 'text/html');
  doc.body.querySelectorAll(DROP).forEach((el) => el.remove());
  doc.body.querySelectorAll('*').forEach((el) => {
    for (const a of [...el.attributes]) {
      const n = a.name.toLowerCase();
      const keep = (el.tagName === 'A' && (n === 'href' || n === 'title')) || (el.tagName === 'IMG' && ['src', 'alt', 'width', 'height'].includes(n));
      if (!keep) el.removeAttribute(a.name);
    }
    if (el.tagName === 'A') {
      const href = el.getAttribute('href') || '';
      if (!SAFE_URL.test(href)) el.removeAttribute('href');
      el.setAttribute('rel', 'noopener');
      if (!href.startsWith('/') && !href.startsWith('#')) el.setAttribute('target', '_blank');
    }
    if (el.tagName === 'IMG') {
      if (!/^https:\/\//i.test(el.getAttribute('src') || '')) el.remove();
      else {
        el.setAttribute('loading', 'lazy');
        if (!el.getAttribute('alt')) el.setAttribute('alt', '');
      }
    }
  });
  return doc.body.innerHTML.trim();
}

const toPost = (r: Row): Post => ({
  slug: r.slug,
  title: r.title,
  excerpt: r.excerpt || '',
  cover: r.cover || '',
  html: cleanPostHtmlClient(r.html || ''),
  author: r.author || 'Al Faiz team',
  tags: r.tags || [],
  date: r.published_at,
  updatedAt: r.updated_at,
});

/** Every published article, newest first. */
export const livePosts = () =>
  live<Post[]>(
    'posts',
    'posts?select=slug,title,excerpt,cover,html,author,tags,published_at,updated_at&published=eq.true&order=published_at.desc',
    (rows) => (rows as Row[]).filter((r) => r.slug && r.title).map(toPost),
  );

'use client';

// Products added in the admin AFTER the last build. The pages are static, so a brand-new product is not in the HTML yet;
// the browser asks Supabase for the (few) products created since the build and shows them in lists, search and its own page.
// Cached in the browser (see live-cache.ts): no request at all while the copy is fresh. Photos are loaded straight from Supabase Storage.

import { useEffect, useState } from 'react';
import { live, readCache } from './live-cache';
import type { Img } from './types';

/** When the static pages were generated (set in next.config.mjs), minus a safety margin for clock differences. */
const SINCE = (() => {
  const t = Date.parse(process.env.NEXT_PUBLIC_CATALOG_AT || '');
  return Number.isFinite(t) ? new Date(t - 10 * 60_000).toISOString() : '';
})();

export type NewProduct = {
  handle: string;
  name: string;
  subtitle: string;
  brand: string;
  brandHandle: string | null;
  collections: string[];
  industries: string[];
  image: string;
  price: number;
  available: boolean;
  updatedAt: string;
};

export type FullProduct = NewProduct & {
  title: string;
  type: string;
  images: Img[];
  options: { name: string; values: string[] }[];
  variants: { title: string; sku: string; available: boolean }[];
  html: string;
  summary: string;
};

type Row = Record<string, unknown>;
const str = (v: unknown) => (typeof v === 'string' ? v : '');
const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

const imagesOf = (v: unknown): Img[] =>
  arr<unknown>(v)
    .map((i) => (typeof i === 'string' ? { src: i } : (i as Partial<Img>)))
    .filter((i): i is Partial<Img> & { src: string } => !!i && typeof i.src === 'string' && !!i.src)
    .map((i) => ({ src: i.src, width: i.width || 1000, height: i.height || 1000, alt: i.alt || '' }));

const toNew = (r: Row): NewProduct => ({
  handle: str(r.handle),
  name: str(r.name) || str(r.title),
  subtitle: str(r.subtitle),
  brand: str(r.brand),
  brandHandle: str(r.brand_handle) || null,
  collections: arr<string>(r.collections),
  industries: arr<string>(r.industries),
  image: imagesOf(r.images)[0]?.src ?? '',
  price: Number(r.price) || 0,
  available: r.available !== false,
  updatedAt: str(r.updated_at),
});

const LIST_PATH = `products?select=handle,name,title,subtitle,brand,brand_handle,collections,industries,images,price,available,updated_at&created_at=gt.${encodeURIComponent(SINCE)}&order=created_at.asc&limit=100`;
const LIST_KEY = `new:${SINCE}`;

/** Products created since the last build (empty when there are none, or Supabase can't be reached). */
export function loadNew(): Promise<NewProduct[]> {
  if (!SINCE) return Promise.resolve([]);
  return live<NewProduct[]>(LIST_KEY, LIST_PATH, (rows) => (rows as Row[]).map(toNew)).catch(() => []);
}

export function useNewProducts(): NewProduct[] {
  const [list, setList] = useState<NewProduct[]>([]);
  useEffect(() => {
    let alive = true;
    const cached = SINCE ? readCache<NewProduct[]>(LIST_KEY) : null;
    if (cached) setList(cached.v);
    loadNew().then((l) => alive && setList(l));
    return () => {
      alive = false;
    };
  }, []);
  return list;
}

/** One published product with everything its page needs; null when it doesn't exist (or isn't published). */
export function loadProduct(handle: string): Promise<FullProduct | null> {
  const path = `products?select=handle,title,name,subtitle,brand,brand_handle,type,collections,industries,images,price,available,options,variants,html,summary,updated_at&handle=eq.${encodeURIComponent(handle)}&limit=1`;
  return live<FullProduct | null>(`product:${handle}`, path, (rows) => {
    const r = (rows as Row[])[0];
    if (!r) return null;
    return {
      ...toNew(r),
      title: str(r.title) || str(r.name),
      type: str(r.type),
      images: imagesOf(r.images),
      options: arr(r.options),
      variants: arr(r.variants),
      html: str(r.html),
      summary: str(r.summary),
    };
  });
}

/** Description HTML written in the admin, with anything executable removed before it reaches the page. */
export function safeHtml(html: string): string {
  if (typeof DOMParser === 'undefined' || !html) return '';
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script,style,iframe,object,embed,link,meta,form,base').forEach((n) => n.remove());
  doc.body.querySelectorAll('*').forEach((el) => {
    for (const a of Array.from(el.attributes)) {
      const n = a.name.toLowerCase();
      if (n.startsWith('on') || ((n === 'href' || n === 'src' || n === 'xlink:href') && /^\s*(javascript|data):/i.test(a.value))) el.removeAttribute(a.name);
    }
    if (el.tagName === 'A') el.setAttribute('rel', 'noopener');
  });
  return doc.body.innerHTML;
}

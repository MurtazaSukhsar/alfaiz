// Small helpers that are safe to use in both server and client components.
import type { QuoteItem } from './types';

/** Shopify CDN images accept ?width= — ask for the size we actually need. */
export function imgUrl(src: string, width: number): string {
  if (!src) return '';
  // Cloudinary: add a width to the transformation (…/upload/f_auto,q_auto/… -> …/upload/f_auto,q_auto,w_500/…)
  if (/res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(src)) return src.replace(/\/upload\/(?:[a-z]_[^/]*\/)?/, `/upload/f_auto,q_auto,w_${width}/`);
  if (!/cdn\.shopify\.com|\/cdn\/shop\//.test(src)) return src;
  const base = src.replace(/([?&])width=\d+(&|$)/, '$1').replace(/[?&]$/, '');
  return `${base}${base.includes('?') ? '&' : '?'}width=${width}`;
}

export function srcSet(src: string, widths: number[]): string | undefined {
  if (/res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(src)) return widths.map((w) => `${imgUrl(src, w)} ${w}w`).join(', ');
  if (!/cdn\.shopify\.com|\/cdn\/shop\//.test(src)) return undefined;
  return widths.map((w) => `${imgUrl(src, w)} ${w}w`).join(', ');
}

export function priceLabel(price: number): string {
  return price > 0 ? `AED ${price.toLocaleString('en-AE', { maximumFractionDigits: 2 })}` : 'Price on request';
}

/** "DeWALT" + "DeWALT DCK355…" -> "DeWALT DCK355…"; "3M" + "6200 respirator" -> "3M 6200 respirator". */
export function fullName(name: string, brand: string): string {
  if (!brand || name.toLowerCase().includes(brand.toLowerCase())) return name;
  return `${brand} ${name}`;
}

export function quoteMessage(items: QuoteItem[], notes: string, siteUrl: string): string {
  const lines = items.map((it, i) => `${i + 1}. ${fullName(it.name, it.brand)} — Qty ${it.qty}\n   ${siteUrl}/products/${it.handle}/`);
  return ['Hello Al Faiz, I would like to order:', '', ...lines, ...(notes.trim() ? ['', `Notes: ${notes.trim()}`] : [])].join('\n');
}

/**
 * Page title for a product: the product name up to its spec list ("…Orbital Sander, 12,000 OPM, …"), cut at a whole
 * word only when very long. Never ends in "…" — Google shortens titles itself, and a cut-off word loses the term
 * people search for. Short names get the product type ("MS Nut" -> "MS Nut – Fasteners").
 */
export function seoTitle(name: string, type = '', max = 80): string {
  const parts = name.split(/,\s+/);
  let t = parts[0];
  for (const next of parts.slice(1)) {
    if (t.length >= 40 || `${t}, ${next}`.length > 70) break;
    t = `${t}, ${next}`;
  }
  if (t.length > max) t = t.slice(0, max + 1).replace(/\s+\S*$/, '');
  t = t.replace(/(\s+(x|by|for|with|and|&|to|in|of|at|from|-|–))+$/i, '').replace(/[\s,–-]+$/, '');
  if (t.length < 28 && type && !t.toLowerCase().includes(type.toLowerCase())) t = `${t} – ${type}`;
  return t;
}

/**
 * Meta description: the product text without its repeated heading, cut at a sentence or whole word (max 158),
 * so every product gets its own readable summary.
 */
export function seoDescription(text: string, name: string, max = 158): string {
  let t = text.replace(/\s+/g, ' ').trim();
  // The summary usually starts with the product heading again, then "The <brand> <model> …". Skip the heading.
  const key = name.split(/\s+/).slice(0, 2).join(' ');
  const again = key.length > 4 ? t.toLowerCase().indexOf(key.toLowerCase(), key.length) : -1;
  if (again > 0 && again < 220) {
    const start = /\bthe\s+$/i.test(t.slice(Math.max(0, again - 4), again)) ? again - 4 : again;
    t = t.slice(start).trim();
  }
  if (t.length <= max) return t;
  const head = t.slice(0, max);
  const stop = head.lastIndexOf('. ');
  if (stop >= 90) return head.slice(0, stop + 1);
  return head.replace(/\s+\S*$/, '').replace(/[\s,;:–-]+$/, '') + '…';
}

'use client';

// Products that are gone from the website: switched off ("Show on website" = off) or deleted in the admin.
// The pages are static, so a product removed after the last build is still in the HTML; the browser asks Supabase
// which products are published right now and hides every built product that is not in that list.
// Cached in the browser (see live-cache.ts): no request at all while the copy is fresh.

import { useEffect, useState } from 'react';
import { live, readCache } from './live-cache';

/** `has(handle)` is true for a product that must not be shown. */
export type Gone = { has(handle: string): boolean };

const NONE: Gone = { has: () => false };
const toList = (rows: unknown) => (rows as { handle: string }[]).map((x) => x.handle);
// An empty answer means "unknown" (e.g. a failed request), never "everything is gone".
const asGone = (published: string[]): Gone => {
  if (!published.length) return NONE;
  const ok = new Set(published);
  return { has: (h) => !ok.has(h) };
};

export function loadHidden(): Promise<Gone> {
  return live<string[]>('pub1', 'rpc/published_handles', toList, 'POST').then(asGone, () => NONE);
}

/** Products to hide (nothing is hidden until the answer arrives). */
export function useHidden(): Gone {
  const [gone, setGone] = useState<Gone>(() => NONE);
  useEffect(() => {
    let alive = true;
    const cached = readCache<string[]>('pub1');
    if (cached) setGone(asGone(cached.v));
    loadHidden().then((g) => alive && setGone(g));
    return () => {
      alive = false;
    };
  }, []);
  return gone;
}

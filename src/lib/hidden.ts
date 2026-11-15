'use client';

// Products switched off in the admin ("Show on website" = off). The pages are static, so a product hidden after the
// last build is still in the HTML; the browser asks Supabase for the (short) list of hidden handles and removes them.
// Cached in the browser (see live-cache.ts): no request at all while the copy is fresh.

import { useEffect, useState } from 'react';
import { live, readCache } from './live-cache';

const NONE: ReadonlySet<string> = new Set();
const toSet = (rows: unknown) => (rows as { handle: string }[]).map((x) => x.handle);
const asSet = (list: string[]): ReadonlySet<string> => (list.length ? new Set(list) : NONE);

export function loadHidden(): Promise<ReadonlySet<string>> {
  return live<string[]>('hidden2', 'rpc/hidden_products', toSet, 'POST').then(asSet, () => NONE);
}

/** Handles of products hidden in the admin (empty until the answer arrives). */
export function useHidden(): ReadonlySet<string> {
  const [hidden, setHidden] = useState<ReadonlySet<string>>(() => NONE);
  useEffect(() => {
    let alive = true;
    const cached = readCache<string[]>('hidden2');
    if (cached) setHidden(asSet(cached.v));
    loadHidden().then((h) => alive && setHidden(h));
    return () => {
      alive = false;
    };
  }, []);
  return hidden;
}

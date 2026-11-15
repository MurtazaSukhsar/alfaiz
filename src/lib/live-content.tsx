'use client';

// Live text: the admin saves text to Supabase (site_content). The pages are static files, so the browser asks Supabase
// for the current text and swaps it in — no rebuild needed. The answer is cached in the browser (see live-cache.ts),
// so opening more pages costs nothing. Until it arrives (or if Supabase can't be reached) the text from the last
// build is shown, so nothing is ever blank.

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { buildContent, built, setWhatsapp, type Content, type EditedContent } from '@/data/site';
import { live, readCache } from './live-cache';

const Ctx = createContext<Content>(built);

/** The current text (live once loaded, otherwise the build-time text). */
export const useContent = () => useContext(Ctx);

const toEdited = (rows: unknown) => Object.fromEntries((rows as { key: string; value: unknown }[]).map((r) => [r.key, r.value])) as EditedContent;

export function LiveContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<Content>(built);

  useEffect(() => {
    let alive = true;
    const apply = (edited: EditedContent) => {
      if (!alive) return;
      const c = buildContent(edited);
      setWhatsapp(c.site.whatsapp);
      setContent(c);
    };
    const cached = readCache<EditedContent>('content'); // shown straight away, even if a little old
    if (cached) apply(cached.v);
    live<EditedContent>('content', 'site_content?select=key,value', toEdited).then(apply, () => {});
    return () => {
      alive = false;
    };
  }, []);

  return <Ctx.Provider value={content}>{children}</Ctx.Provider>;
}

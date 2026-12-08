'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { trackView } from '@/lib/track';

/** Counts one anonymous page view per page opened (see lib/track.ts). Renders nothing. */
export function VisitTracker() {
  const path = usePathname();
  useEffect(() => {
    // the address bar is the truth (live product pages are served from the 404 page)
    const id = window.setTimeout(() => trackView(window.location.pathname), 400);
    return () => window.clearTimeout(id);
  }, [path]);
  return null;
}

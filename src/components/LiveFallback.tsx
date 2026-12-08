'use client';

// The 404 page doubles as the page for products added in the admin after the last build: when the address is
// /products/<handle>/ or /blog/<slug>/ (a page that doesn't exist as a file yet), load it from Supabase instead of showing
// "page not found". Works on any host that serves 404.html for unknown addresses.

import { useEffect, useState, type ReactNode } from 'react';
import { LiveProductPage } from './LiveProductPage';
import { LivePostPage } from './BlogLive';

export function LiveFallback({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<'wait' | 'product' | 'post' | 'other'>('wait');
  useEffect(() => {
    const path = window.location.pathname;
    setMode(/^\/products\/[^/]+\/?$/.test(path) ? 'product' : /^\/blog\/[^/]+\/?$/.test(path) ? 'post' : 'other');
  }, []);
  if (mode === 'product') return <LiveProductPage />;
  if (mode === 'post') return <LivePostPage fallback={children} />;
  return <div hidden={mode === 'wait'}>{children}</div>;
}

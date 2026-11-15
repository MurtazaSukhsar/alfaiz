'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useHidden } from '@/lib/hidden';

/** Renders its children unless the product was hidden in the admin after the last build. */
export function Hidable({ handle, children }: { handle: string; children: ReactNode }) {
  const hidden = useHidden();
  return hidden.has(handle) ? null : <>{children}</>;
}

/** Product page: replaced by a short notice when the product was hidden in the admin after the last build. */
export function ProductGuard({ handle, children }: { handle: string; children: ReactNode }) {
  const hidden = useHidden();
  if (!hidden.has(handle)) return <>{children}</>;
  return (
    <div className="wrap flex flex-col items-start gap-4 py-24">
      <h1 className="text-[clamp(28px,4vw,44px)] font-bold tracking-[-0.02em]">This product is no longer available</h1>
      <p className="max-w-[520px] text-base leading-relaxed text-muted">It has been removed from our catalogue. Browse our other products or message us and we’ll help you find an alternative.</p>
      <Link href="/collections/all/" className="pill pill-dark">
        Browse all products
      </Link>
    </div>
  );
}

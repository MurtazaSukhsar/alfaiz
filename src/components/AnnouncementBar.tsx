'use client';

import { useEffect, useState } from 'react';
import { site } from '@/data/site';

/** Slim top bar from the live store: rotating message + WhatsApp and email. */
export function AnnouncementBar() {
  const [i, setI] = useState(0);
  const msgs = site.announcements;

  useEffect(() => {
    if (msgs.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % msgs.length), 4500);
    return () => window.clearInterval(t);
  }, [msgs.length]);

  return (
    <div className="footer-gradient text-white">
      <div className="wrap flex h-9 items-center justify-center text-center text-[12.5px]">
        <p key={i} className="anim-msg truncate font-medium text-white/90" aria-live="polite">
          {msgs[i]}
        </p>
      </div>
    </div>
  );
}

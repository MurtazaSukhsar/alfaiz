'use client';

import { useEffect } from 'react';

/**
 * One small runtime for the page effects:
 *  - Spotlight cards: a soft glow follows the cursor on any `.spot` element (sets --mx / --my).
 *  - Blur reveal: adds `is-in` to `[data-reveal-text]` headings when they scroll into view.
 */
export function FxRuntime() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const el = (e.target as HTMLElement | null)?.closest?.<HTMLElement>('.spot');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    // Touch safety net: on some phones a tap on a card link (`a.spot`) never turns into a click.
    // If a touch tap ends on one and no click follows, open the link ourselves.
    let tap: { x: number; y: number; a: HTMLAnchorElement } | null = null;
    let clicked = false;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      const a = (e.target as HTMLElement | null)?.closest?.<HTMLAnchorElement>('a.spot[href]') ?? null;
      tap = a ? { x: e.clientX, y: e.clientY, a } : null;
      clicked = false;
    };
    const onUp = (e: PointerEvent) => {
      const t = tap;
      tap = null;
      if (!t || e.pointerType !== 'touch') return;
      if (Math.hypot(e.clientX - t.x, e.clientY - t.y) > 10) return;
      window.setTimeout(() => {
        if (clicked) return;
        if (t.a.target === '_blank') window.open(t.a.href, '_blank', 'noopener');
        else window.location.assign(t.a.href);
      }, 350);
    };
    const onClick = () => (clicked = true);
    // Computers: a PC without a default mail app does nothing on mailto: links, so open Gmail's compose window instead.
    // Phones and tablets keep the normal mailto: (their own mail app).
    const onMail = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) return; // phones: their own mail app
      const a = (e.target as HTMLElement | null)?.closest?.<HTMLAnchorElement>('a[href^="mailto:"]');
      if (!a) return;
      try {
        const u = new URL(a.href);
        const q = new URLSearchParams({ view: 'cm', fs: '1', to: decodeURIComponent(u.pathname) });
        const su = u.searchParams.get('subject');
        const body = u.searchParams.get('body');
        if (su) q.set('su', su);
        if (body) q.set('body', body);
        e.preventDefault();
        window.open(`https://mail.google.com/mail/?${q.toString()}`, '_blank', 'noopener');
      } catch {}
    };
    window.addEventListener('click', onMail);
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('click', onClick, { capture: true, passive: true });

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('is-in');
            io.unobserve(en.target);
          }
        }),
      { threshold: 0.4 },
    );
    const watch = () => document.querySelectorAll('[data-reveal-text]:not(.is-in)').forEach((el) => (reduce ? el.classList.add('is-in') : io.observe(el)));
    watch();
    // pick up headings on pages opened later (client navigation) — at most once per frame,
    // not on every single DOM change (the hero slider and tickers change the DOM a lot)
    let queued = 0;
    const mo = new MutationObserver(() => {
      if (!queued) queued = requestAnimationFrame(() => ((queued = 0), watch()));
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('click', onMail);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('click', onClick, { capture: true });
      cancelAnimationFrame(queued);
      io.disconnect();
      mo.disconnect();
    };
  }, []);
  return null;
}

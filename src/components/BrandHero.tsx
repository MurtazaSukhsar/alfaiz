'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { waLink } from '@/data/site';
import { useContent } from '@/lib/live-content';
import { Icon } from './Icons';

export type HeroSlideView = {
  label: string;
  title1: string;
  title2: string;
  text: string;
  image: string;
  focus: 'left' | 'center' | 'right';
  alt?: string;
  href: string;
  /** category name for the “Explore …” button */
  name: string;
};

const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties;
const FOCUS = { left: '4% 50%', center: '50% 50%', right: '96% 50%' } as const;

/** Built-in banners (/images/banners/name.webp, 2400 × 1600) also exist at 1920 and 1280px wide,
 *  plus a phone crop without the white side (-m1200 / -m800, 5:4). */
const isBuiltIn = (src: string) => /^\/images\/banners\/[\w-]+\.webp$/.test(src) && !/-m?\d+\.webp$/.test(src);
/** Banners live on Cloudinary (alfaiz/banners/<name>); the phone crop (5:4, products on the right) is made on the fly. */
const CLD = 'https://res.cloudinary.com/o29bwz7m/image/upload';
const bannerId = (src: string) => src.replace(/^\/images\/banners\/([\w-]+)\.webp$/, 'alfaiz/banners/$1');
const cld = (src: string, t: string) => `${CLD}/${t}/${bannerId(src)}`;
/** Desktop: the photo is as tall as the hero (clamp(460px, 42vw, 700px)) and 3:2, so 1.5× as wide. */
const SIZES = '(min-width: 1024px) clamp(690px, 63vw, 1050px), 100vw';

/**
 * Home hero: one full-width banner per category — the real products in their setting on the right,
 * fading to white on the left behind the text, and a “Get a quote” button that opens WhatsApp with
 * that range.
 * Moves on its own (every 6.5s unless set in the admin); arrows, dots, keyboard and swipe also work.
 */
export function BrandHero({ titles }: { titles: Record<string, string> }) {
  // slide text comes from the admin (live from Supabase); category names/links from the catalogue
  const { hero } = useContent();
  const slides = useMemo<HeroSlideView[]>(
    () =>
      hero.slides.map((x) => {
        const t = titles[x.collection];
        return { ...x, focus: x.focus || 'center', href: t ? `/collections/${x.collection}/` : '/collections/all/', name: t ?? 'all products' };
      }),
    [hero, titles],
  );
  const [index, setIndex] = useState(0);
  const [hold, setHold] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const n = slides.length;
  const s = slides[index];
  const go = useCallback((i: number) => setIndex(((i % n) + n) % n), [n]);
  useEffect(() => {
    if (index >= n) setIndex(0);
  }, [index, n]);

  useEffect(() => {
    if (hold || n < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setTimeout(() => go(index + 1), Math.round((hero.seconds ?? 6.5) * 1000));
    return () => window.clearTimeout(t);
  }, [index, hold, n, go, hero.seconds]);

  // Photos load one at a time: the first with the page, the next one once the page has finished
  // loading, the rest as the slider reaches them (instead of all six up front — ~1 MB on a phone).
  const [ready, setReady] = useState(false);
  const [seen, setSeen] = useState<number[]>([0]);
  useEffect(() => {
    const on = () => setReady(true);
    if (document.readyState === 'complete') {
      const t = window.setTimeout(on, 800);
      return () => window.clearTimeout(t);
    }
    window.addEventListener('load', on, { once: true });
    return () => window.removeEventListener('load', on);
  }, []);
  useEffect(() => setSeen((v) => (v.includes(index) ? v : [...v, index])), [index]);
  const wanted = (i: number) => seen.includes(i) || (ready && i === (index + 1) % n);

  if (!s) return null;

  return (
    <section
      aria-labelledby="hero-title"
      aria-roledescription="carousel"
      className="relative isolate w-full overflow-clip bg-white text-ink lg:h-[clamp(460px,42vw,700px)]"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocusCapture={() => setHold(true)}
      onBlurCapture={() => setHold(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(index + 1);
        if (e.key === 'ArrowLeft') go(index - 1);
      }}
      onTouchStart={(e) => {
        touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        setHold(true);
      }}
      onTouchEnd={(e) => {
        const t = touch.current;
        touch.current = null;
        setHold(false);
        if (!t) return;
        const dx = e.changedTouches[0].clientX - t.x;
        const dy = e.changedTouches[0].clientY - t.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
      }}
    >
      {/* Full-width banner: the products and their setting on the right, fading to white on the left
          behind the text (desktop: the whole photo, as tall as the hero, pinned to the right edge).
          Phones/tablets: the products on top, the text below on white. */}
      {slides.map((x, i) =>
        !wanted(i) ? null : (
          <picture key={x.image + i}>
            {isBuiltIn(x.image) && <source media="(max-width: 639px)" srcSet={`${cld(x.image, 'c_fill,ar_5:4,g_east,w_800,f_auto,q_auto')} 800w, ${cld(x.image, 'c_fill,ar_5:4,g_east,w_1200,f_auto,q_auto')} 1200w`} sizes="100vw" />}
            {isBuiltIn(x.image) && <source srcSet={`${cld(x.image, 'w_1280,f_auto,q_auto')} 1280w, ${cld(x.image, 'f_auto,q_auto')} 1536w`} sizes={SIZES} />}
            <img
              src={isBuiltIn(x.image) ? cld(x.image, 'f_auto,q_auto') : x.image}
              alt={i === index ? x.alt?.trim() || `${x.name} from Al Faiz Hardware` : ''}
              aria-hidden={i !== index}
              fetchPriority={i === 0 ? 'high' : 'low'}
              decoding="async"
              style={{ '--fx': FOCUS[x.focus] || FOCUS.center } as CSSProperties}
              className={`absolute inset-x-0 top-0 -z-20 h-[80vw] w-full object-cover [object-position:var(--fx)] transition-opacity duration-700 ease-out sm:h-[62.5vw] lg:inset-0 lg:h-full lg:object-contain lg:[object-position:100%_50%] hero-photo ${i === index ? 'opacity-100' : 'opacity-0'}`}
            />
          </picture>
        ),
      )}
      {/* phones/tablets: the photo melts into the white text area below it */}
      <span aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[80vw] bg-[linear-gradient(180deg,rgba(255,255,255,0)_72%,#fff_100%)] sm:h-[62.5vw] lg:hidden" />
      {/* desktop: soft white behind the text; the photo stays visible whatever photo is uploaded */}
      <span aria-hidden="true" className="absolute inset-y-0 left-0 -z-10 hidden w-[46%] bg-[linear-gradient(90deg,rgba(255,255,255,0.94)_0%,rgba(255,255,255,0.78)_45%,rgba(255,255,255,0)_100%)] lg:block" />

      <div className="wrap relative flex h-full flex-col pb-20 pt-[calc(80vw-18px)] sm:pt-[calc(62.5vw-16px)] lg:justify-center lg:pb-14 lg:pt-8">
        <div className="grid lg:max-w-[min(540px,40vw)]">
          {slides.map((x, i) => (i === index ? null : <SlideText key={`ghost-${i}`} s={x} ghost />))}
          <SlideText key={`txt-${index}`} s={s} />
        </div>

        {n > 1 && (
          <div className="absolute inset-x-0 bottom-5 sm:bottom-6">
            <div className="wrap flex items-center justify-between gap-4">
              <ol className="flex items-center gap-1.5" aria-label="Slides">
                {slides.map((x, i) => (
                  <li key={x.image + i}>
                    <button type="button" onClick={() => go(i)} aria-label={`Slide ${i + 1}: ${x.name}`} aria-current={i === index || undefined} className="group grid h-6 place-items-center">
                      <span className={`relative block h-1 overflow-hidden rounded-full transition-all duration-500 ${i === index ? 'w-10 bg-ink/15' : 'w-4 bg-ink/20 group-hover:bg-ink/40'}`}>
                        {i === index && !hold && <span key={`p-${index}`} className="be-timer absolute inset-0 origin-left bg-accent" style={{ animationDuration: `${Math.round((hero.seconds ?? 6.5) * 1000)}ms` }} />}
                        {i === index && hold && <span className="absolute inset-0 bg-accent" />}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
              <div className="flex items-center gap-2">
                <span className="mr-1 hidden rounded-md bg-white/90 px-2 py-1 text-[13px] font-semibold tabular-nums text-muted sm:block">
                  {String(index + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
                </span>
                <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide" className="hidden sm:grid size-10 place-items-center rounded-lg bg-white text-ink ring-1 ring-line transition hover:bg-ink hover:text-white hover:ring-ink">
                  <Icon name="arrow" size={16} strokeWidth={2.2} className="rotate-180" />
                </button>
                <button type="button" onClick={() => go(index + 1)} aria-label="Next slide" className="hidden sm:grid size-10 place-items-center rounded-lg bg-white text-ink ring-1 ring-line transition hover:bg-ink hover:text-white hover:ring-ink">
                  <Icon name="arrow" size={16} strokeWidth={2.2} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/** Label, headline, text and buttons of one slide. `ghost` copies are invisible and only reserve space. */
function SlideText({ s, ghost = false }: { s: HeroSlideView; ghost?: boolean }) {
  const { site } = useContent();
  const anim = ghost ? '' : 'be-in';
  return (
    <div aria-hidden={ghost || undefined} className={`flex flex-col gap-4 pb-2 [grid-area:1/1] sm:gap-5 lg:pb-0 ${ghost ? 'invisible' : ''}`}>
      <span className={`${anim} inline-flex w-fit items-center gap-2 rounded-md bg-chip px-3 py-1.5 text-[12.5px] font-semibold text-ink-2`} style={d(0)}>
        <span className="size-1.5 rounded-full bg-accent" />
        {s.label}
      </span>
      <h2 id={ghost ? undefined : 'hero-title'} className={`${anim} text-[clamp(32px,3.9vw,56px)] font-bold leading-[1.04] tracking-[-0.035em]`} style={d(0.08)}>
        <span className="block">{s.title1}</span>
        <span className="block text-accent">{s.title2}</span>
      </h2>
      <p className={`${anim} max-w-[500px] text-[15px] leading-relaxed text-muted sm:text-[17px]`} style={d(0.16)}>
        {s.text}
      </p>
      <div className={`${anim} flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5`} style={d(0.24)}>
        <a
          href={waLink(`Hello Al Faiz, I would like a quote for ${s.name}:`)}
          target="_blank"
          rel="noopener"
          tabIndex={ghost ? -1 : undefined}
          className="pill pill-lg fx justify-between bg-accent text-white hover:brightness-110 max-sm:w-full"
        >
          <span>
            Get a quote<span className="sr-only"> for {s.name} on WhatsApp</span>
          </span>
          <span className="pill-dot bg-white text-accent">
            <Icon name="arrow" size={15} strokeWidth={2.4} />
          </span>
        </a>
        <Link href={s.href} tabIndex={ghost ? -1 : undefined} prefetch={ghost ? false : true} className="pill pill-lg justify-center bg-white text-ink ring-1 ring-line transition hover:bg-chip hover:ring-ink/25 max-sm:w-full">
          Explore {s.name}
        </Link>
      </div>
      <a href={site.phoneHref} tabIndex={ghost ? -1 : undefined} className={`${anim} hidden w-fit items-center gap-2 text-[14px] font-semibold text-muted hover:text-ink sm:inline-flex`} style={d(0.3)}>
        <Icon name="phone" size={15} />
        Or call {site.phone}
      </a>
    </div>
  );
}

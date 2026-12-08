'use client';

// Home-page sections whose TEXT comes from the admin. They render the text from the last build first (so the HTML
// is complete for Google), then switch to the live text from Supabase (see src/lib/live-content.tsx).
// Product data that can't change without a rebuild (names, photos) is passed in from the server as props.

import Link from 'next/link';
import type { CSSProperties } from 'react';
import { brandLogo, waLink } from '@/data/site';
import { useContent } from '@/lib/live-content';
import { Icon, type IconName } from './Icons';
import { BlurText } from './fx/BlurText';
import { BrandEdit, type EditIssue, type EditItem } from './BrandEdit';
import { TestimonialsSection } from './ui/testimonials-with-marquee';

/** product details the Brand Edit needs, by handle */
export type EditProductLite = Record<string, { name: string; image: string }>;
/** category title + fallback photo, by collection handle */
export type CollectionLite = Record<string, { title: string; image: string }>;

/* ---------------------------------------------------------------- The Brand Edit */

export function EditLive({ products, titles }: { products: EditProductLite; titles: Record<string, string> }) {
  const { brandEdit, brandStrip } = useContent();
  const issues: EditIssue[] = brandEdit.flatMap((e) => {
    const items: EditItem[] = e.products.flatMap(({ handle, label, spec }) => {
      const p = products[handle];
      return p ? [{ href: `/products/${handle}/`, label: label || p.name, spec, name: p.name, image: p.image }] : [];
    });
    if (!e.brand || !items.length) return [];
    return [{ brand: e.brand, name: e.name || titles[e.brand] || e.brand, note: e.note, logo: brandLogo(e.brand, brandStrip), items: items.slice(0, 3) }];
  });
  if (!issues.length) return null;
  return <BrandEdit issues={issues} />;
}

/* ---------------------------------------------------------------- All categories */

/** Extra zoom for category photos with a lot of empty space around the product. */
const TILE_ZOOM: Record<string, number> = { 'caster-wheels': 1.75, 'adhesives-sealants': 1.3, 'packaging-and-sealing': 1.15 };

export function CategoriesLive({ lite, thumbs }: { lite: CollectionLite; thumbs: { src: string; name: string }[] }) {
  const { homeCategories } = useContent();
  const tiles = homeCategories.flatMap((t) => {
    const c = lite[t.handle];
    const src = t.image || c?.image || '';
    return c && src ? [{ handle: t.handle, title: t.title || c.title, image: src }] : [];
  });
  return (
    <section aria-labelledby="cats-title" className="pt-12 sm:pt-16">
      <div className="wrap">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 sm:mb-8">
          <div className="flex flex-col gap-2">
            <span className="eyebrow text-accent">Every aisle</span>
            <BlurText as="h2" id="cats-title" className="text-[clamp(26px,3vw,38px)] font-semibold leading-[1.08] tracking-[-0.025em]" text="Shop by category" />
          </div>
          <Link href="/collections/all/" className="nudge-host inline-flex h-10 items-center gap-1.5 text-sm font-semibold text-accent">
            Explore all products
            <Icon name="arrow" size={15} strokeWidth={2.2} className="nudge" />
          </Link>
        </div>

        <ul className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:grid-cols-7">
          {tiles.map((t) => (
            <li key={t.handle} className="reveal">
              <a
                href={`/collections/${t.handle}/`}
                className="spot group flex h-full flex-col items-center gap-2 rounded-[10px] bg-white p-2 pb-3 text-center ring-1 ring-line-soft transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_32px_-20px_rgba(21,23,26,.45)] hover:ring-accent/40 sm:p-3 sm:pb-4"
              >
                <span className="grid aspect-square w-full place-items-center overflow-hidden rounded-2xl bg-[#F4F4F1] p-1 transition duration-300 group-hover:bg-accent-soft sm:p-1.5">
                  <img
                    src={t.image}
                    alt={t.title}
                    loading="lazy"
                    style={{ '--z': TILE_ZOOM[t.handle] ?? 1.06 } as CSSProperties}
                    className="h-full w-full scale-[var(--z)] object-contain mix-blend-multiply transition duration-500 ease-out group-hover:scale-[calc(var(--z)*1.08)]"
                  />
                </span>
                <span className="text-[12.5px] font-semibold leading-tight text-ink sm:text-[14px]">{t.title}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="reveal mt-3 min-h-[170px]">
          <AllProductsTile thumbs={thumbs} />
        </div>
      </div>
    </section>
  );
}

/** Closing tile of the category grid: a floating mosaic of real products + one clear call to action. */
function AllProductsTile({ thumbs }: { thumbs: { src: string; name: string }[] }) {
  const { brandStrip } = useContent();
  return (
    <Link
      href="/collections/all/"
      className="group relative isolate flex h-full items-center justify-between gap-4 overflow-hidden rounded-[10px] bg-ink p-5 text-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_40px_-20px_rgba(21,23,26,.6)] sm:p-6"
    >
      <span aria-hidden="true" className="absolute -bottom-24 -left-16 -z-10 size-64 rounded-full bg-accent/20 blur-3xl transition duration-500 group-hover:bg-accent/30" />

      <span className="flex min-w-0 flex-col gap-3">
        <span className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-white/55">Can’t see your category?</span>
          <span className="max-w-[560px] text-[20px] font-semibold leading-[1.15] tracking-[-0.02em] sm:text-[26px]">
            Explore a wide range of products across multiple categories
          </span>
          <span className="text-[13px] text-white/60 sm:text-sm">
            {brandStrip.length} brands · filter, search &amp; add to cart
          </span>
        </span>
        <span className="mt-1 inline-flex h-10 w-fit items-center gap-2 rounded-full bg-white pl-4 pr-1.5 text-sm font-semibold text-ink transition duration-300 group-hover:bg-accent group-hover:text-white">
          Shop all products
          <span className="grid size-7 place-items-center rounded-full bg-ink text-white transition duration-300 group-hover:-rotate-45 group-hover:bg-white group-hover:text-accent">
            <Icon name="arrow" size={14} strokeWidth={2.2} />
          </span>
        </span>
      </span>

      <span aria-hidden="true" className="hidden shrink-0 grid-cols-3 gap-2 sm:grid">
        {thumbs.map((t, i) => (
          <span
            key={t.src}
            className="all-thumb grid size-[64px] place-items-center rounded-2xl bg-white p-1.5 shadow-[0_8px_18px_-8px_rgba(0,0,0,.5)] lg:size-[72px]"
            style={{ '--i': i } as CSSProperties}
          >
            <img src={t.src} alt={t.name} loading="lazy" className="max-h-full max-w-full object-contain" />
          </span>
        ))}
      </span>
    </Link>
  );
}

/* ---------------------------------------------------------------- Industries */

export function IndustriesLive() {
  const { industries, site } = useContent();
  return (
    <section aria-labelledby="ind-title" className="pb-4 pt-12 sm:pb-6 sm:pt-16">
      <div className="wrap">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 sm:mb-8">
          <div className="flex max-w-[600px] flex-col gap-2">
            <span className="eyebrow text-accent">Industries we serve</span>
            <BlurText as="h2" id="ind-title" className="text-[clamp(26px,3vw,38px)] font-semibold leading-[1.08] tracking-[-0.025em]" text={`Supplying every trade since ${site.since}`} />
            <p className="text-[15px] leading-relaxed text-muted">Choose your industry to see the tools and supplies teams like yours order from us.</p>
          </div>
          <Link href="/pages/bulk-special-product-request/" className="pill pill-dark">
            Bulk &amp; special request
            <span className="pill-dot bg-white/15">
              <Icon name="arrow" size={14} strokeWidth={2.2} />
            </span>
          </Link>
        </div>

        <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          {industries.map((it) => (
            <li key={it.slug}>
              <Link
                href={`/industries/${it.slug}/`}
                className="group flex h-full flex-col overflow-hidden rounded-[10px] bg-white ring-1 ring-line-soft transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_32px_-20px_rgba(21,23,26,.45)] hover:ring-accent/40 lg:flex-row lg:items-stretch"
              >
                <span className="flex flex-1 flex-col justify-between gap-2 p-3.5 sm:p-4 lg:order-first lg:w-[46%] lg:flex-none">
                  <span className="flex flex-col gap-1">
                    <span className="text-[14.5px] font-semibold leading-tight text-ink sm:text-[15.5px]">{it.title}</span>
                    <span className="hidden text-[12.5px] leading-snug text-muted sm:block">{it.text}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-accent">
                    View products<span className="sr-only"> for {it.title}</span>
                    <Icon name="arrow" size={12} strokeWidth={2.4} className="transition group-hover:translate-x-0.5" />
                  </span>
                </span>
                <span className="relative order-first aspect-[4/3] overflow-hidden bg-chip lg:order-none lg:aspect-auto lg:min-h-[150px] lg:flex-1">
                  <img src={it.image} alt={`${it.title} tools and supplies`} loading="lazy" className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Brands (moving strip) */

export function BrandMarqueeLive() {
  const { brandStrip } = useContent();
  const Track = ({ hidden = false }: { hidden?: boolean }) => (
    <ul aria-hidden={hidden || undefined} className="animate-marquee flex shrink-0 [gap:var(--gap)] group-hover:[animation-play-state:paused]">
      {brandStrip.map((b) => (
        <li key={b.handle}>
          <Link
            href={`/collections/${b.handle}/`}
            title={`Shop ${b.name}`}
            tabIndex={hidden ? -1 : undefined}
            className="spot group/logo flex h-24 w-[190px] items-center justify-center rounded-2xl border border-line-soft bg-white px-6 shadow-[0_1px_2px_rgba(21,23,26,.04)] transition duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-[0_16px_28px_-14px_rgba(21,23,26,.3)] sm:h-28 sm:w-[230px]"
          >
            <img src={brandLogo(b.handle, brandStrip)} alt={`${b.name} logo`} loading="lazy" className="max-h-12 w-auto max-w-full object-contain transition duration-300 group-hover/logo:scale-105 sm:max-h-[56px]" />
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <section id="brands" aria-labelledby="brands-title" className="pt-12 sm:pt-16">
      <div className="wrap">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 sm:mb-8">
          <div className="flex flex-col gap-2">
            <span className="eyebrow text-accent">Our brands</span>
            <BlurText
              as="h2"
              id="brands-title"
              className="text-[clamp(26px,3vw,38px)] font-semibold leading-[1.08] tracking-[-0.025em]"
              text={`Genuine tools from ${brandStrip.length} trusted brands`}
            />
          </div>
          <p className="max-w-[340px] text-[15px] leading-relaxed text-muted">Tap a brand to see everything we stock from them.</p>
        </div>
        <div className="group flex overflow-hidden py-2 [--duration:55s] [--gap:16px] [mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent)]">
          <Track />
          <Track hidden />
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Testimonials */

export function TestimonialsLive() {
  const { reviews } = useContent();
  return (
    <TestimonialsSection
      title="What Our Clients Say About Us"
      description="Trusted by thousands of customers across the UAE."
      testimonials={reviews.map((r) => ({ author: { name: r.name, handle: 'Al Faiz customer' }, text: r.text }))}
    />
  );
}

/* ---------------------------------------------------------------- Trust strip */

export function TrustStripLive() {
  const { features } = useContent();
  return (
    <section id="about" aria-label="Why buy from Al Faiz" className="pt-4 sm:pt-5">
      <div className="wrap">
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line-soft bg-line-soft lg:grid-cols-4">
          {features.map((f) => (
            <li key={f.title} className="flex flex-col items-start gap-2.5 bg-white p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-accent sm:size-11">
                <Icon name={f.icon as IconName} size={18} />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-[14px] font-semibold leading-tight sm:text-[15px]">{f.title}</span>
                <span className="text-[12.5px] leading-snug text-muted sm:text-[13px]">{f.short}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- FAQ */

export function FaqLive() {
  const { faqs, site } = useContent();
  return (
    <section id="faq" className="pb-20 pt-10 sm:pb-24 sm:pt-14">
      <div className="wrap grid gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col items-start gap-3 lg:col-span-4">
          <BlurText as="h2" className="text-[26px] font-semibold tracking-[-0.02em] sm:text-[32px]" text="Frequently asked questions" />
          <p className="text-[15px] leading-relaxed text-muted">
            Something else? Call {site.phone} or message us on WhatsApp.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Link href="/pages/faq/" className="pill pill-dark nudge-host">
              Read all FAQs
              <span className="pill-dot bg-white/15">
                <Icon name="arrow" size={14} strokeWidth={2.2} />
              </span>
            </Link>
            <a href={waLink()} target="_blank" rel="noopener" className="pill pill-outline">
              <Icon name="chat" size={16} />
              Chat with us on WhatsApp
            </a>
          </div>
        </div>
        <div className="border-t border-line lg:col-span-8">
          {faqs.map((f, i) => (
            <details key={f.q} open={i === 0} className="group border-b border-line">
              <summary className="flex min-h-16 cursor-pointer items-center justify-between gap-6 py-3.5 text-[16px] font-medium text-ink">
                <h3 className="text-[16px] font-medium leading-snug text-ink">{f.q}</h3>
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-ink ring-1 ring-line-soft transition duration-300 group-open:rotate-45 group-open:bg-ink group-open:text-white">
                  <Icon name="plus" size={15} strokeWidth={2} />
                </span>
              </summary>
              <p className="max-w-[640px] pb-5 pr-12 text-[15px] leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

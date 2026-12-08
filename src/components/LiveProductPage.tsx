'use client';

// Page for a product that was added in the admin after the last build. The server sends this page for any
// /products/<handle>/ that has no static page (see public/.htaccess and vercel.json); it reads the handle from the
// address and loads the product from Supabase. After the next build the product gets a normal static page.

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { waLink } from '@/data/site';
import { fullName } from '@/lib/format';
import { loadProduct, safeHtml, type FullProduct } from '@/lib/live-products';
import { keySpecs, splitSpecs } from '@/lib/specs';
import { Icon } from './Icons';
import { Gallery, QuoteBox, SizeProvider } from './ProductBuy';
import { ReadMore } from './ReadMore';
import { Breadcrumbs } from './Section';
import { SpecTables } from './SpecTables';
import { SizePicker } from './SizePicker';
import { sizesFor } from '@/data/size-groups';

/** Handle from the address: /products/<handle>/ (for local testing: /products/_live/?p=<handle>). */
function handleFromUrl(): string {
  const fromQuery = new URLSearchParams(window.location.search).get('p');
  if (fromQuery) return fromQuery;
  const parts = window.location.pathname.split('/').filter(Boolean);
  const h = parts[0] === 'products' ? decodeURIComponent(parts[1] || '') : '';
  return h === '_live' ? '' : h;
}

export function LiveProductPage() {
  const [p, setP] = useState<FullProduct | null | undefined>(undefined);

  useEffect(() => {
    const handle = handleFromUrl();
    if (!handle) {
      setP(null);
      return;
    }
    let alive = true;
    loadProduct(handle).then(
      (v) => alive && setP(v),
      () => alive && setP(null),
    );
    return () => {
      alive = false;
    };
  }, []);

  const title = p ? fullName(p.name, p.brand) : '';
  useEffect(() => {
    if (title) document.title = `${title} | Al Faiz Hardware`;
  }, [title]);

  const parts = useMemo(() => (p ? splitSpecs(safeHtml(p.html)) : { html: '', tables: [] }), [p]);
  const headline = useMemo(() => keySpecs(parts.tables), [parts]);

  if (p === undefined) return <div className="wrap py-24 text-muted">Loading product…</div>;

  if (p === null)
    return (
      <section className="py-28">
        <div className="wrap flex flex-col items-center gap-4 text-center">
          <h1 className="text-[clamp(26px,3.4vw,40px)] font-extrabold tracking-[-0.02em]">This product is not available</h1>
          <p className="max-w-[520px] text-base leading-relaxed text-muted">It may have been removed or renamed. Browse the catalog or send us the name and we’ll help.</p>
          <Link href="/collections/all/" className="btn btn-primary">
            Browse products
          </Link>
        </div>
      </section>
    );

  const { html: description, tables } = parts;

  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs items={[{ href: '/', label: 'Home' }, { href: '/collections/all/', label: 'Products' }, { label: p.name }]} />
      </div>

      <section className="pb-16 pt-6">
        <div className="wrap grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
          <Gallery images={p.images} name={title} />

          <SizeProvider>
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              {p.brand &&
                (p.brandHandle ? (
                  <Link href={`/collections/${p.brandHandle}/`} className="eyebrow self-start text-accent hover:underline">
                    {p.brand}
                  </Link>
                ) : (
                  <span className="eyebrow text-accent">{p.brand}</span>
                ))}
              <h1 className="text-[clamp(26px,3vw,38px)] font-bold leading-[1.12] tracking-[-0.02em]">{p.name}</h1>
              {p.subtitle && <p className="text-base leading-relaxed text-muted">{p.subtitle}</p>}
              <span className="inline-flex items-center gap-2 text-sm font-medium">
                <span className={`size-2 rounded-full ${p.available ? 'bg-[#2F8F4E]' : 'bg-muted'}`} />
                {p.available ? 'In stock' : 'Currently sold out'}
              </span>
            </div>


            {p.variants.length > 1 && (
              <div className="flex flex-col gap-2">
                <span className="text-sm font-semibold">Available options</span>
                <ul className="flex flex-wrap gap-2">
                  {p.variants.map((v) => (
                    <li
                      key={v.title}
                      className={`rounded-lg border px-3 py-1.5 text-sm ${v.available ? 'border-line bg-white' : 'border-line-soft bg-paper text-muted line-through'}`}
                    >
                      {v.title}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {headline.length > 0 && (
              <div className="rounded-2xl bg-white p-4 ring-1 ring-line-soft sm:p-5">
                <dl className="grid grid-cols-2 gap-x-5 gap-y-3">
                  {headline.map(([k, v]) => (
                    <div key={k} className="flex min-w-0 flex-col gap-0.5">
                      <dt className="truncate text-[12px] font-medium uppercase tracking-[0.06em] text-muted">{k}</dt>
                      <dd className="text-[15px] font-semibold leading-snug text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>
                <a href="#specifications" className="nudge-host mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                  All specifications
                  <Icon name="arrow" size={14} strokeWidth={2.2} className="nudge rotate-90" />
                </a>
              </div>
            )}

            <QuoteBox item={{ handle: p.handle, name: p.name, brand: p.brand, image: p.images[0]?.src ?? '' }} price={p.price} available={p.available} sizes={sizesFor(p.handle)} picker={<SizePicker handle={p.handle} />} />

            <ul className="flex flex-col gap-3.5 text-sm text-ink-2">
              <li className="flex items-start gap-3">
                <Icon name="truck" size={20} className="shrink-0 text-ink" />
                <span>
                  <strong className="font-semibold text-ink">Delivery across the UAE.</strong> Terms and conditions apply.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Icon name="shield" size={20} className="shrink-0 text-ink" />
                <span>
                  <strong className="font-semibold text-ink">Manufacturer warranty.</strong> Service warranty on eligible products; spare parts are chargeable.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Icon name="card" size={20} className="shrink-0 text-ink" />
                <span>
                  <strong className="font-semibold text-ink">Flexible payment.</strong> Cash, card, bank transfer, cheque after delivery or advance.
                </span>
              </li>
            </ul>
          </div>
          </SizeProvider>
        </div>
      </section>

      {(description || tables.length > 0) && (
        <section className="border-y border-line bg-white py-14">
          <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="flex min-w-0 flex-col gap-12">
              {description && (
                <div>
                  <h2 className="mb-5 text-2xl font-bold tracking-[-0.02em]">Product details</h2>
                  <ReadMore html={description} />
                </div>
              )}
              {tables.length > 0 && (
                <div id="specifications" className="scroll-mt-32">
                  <SpecTables tables={tables} />
                </div>
              )}
            </div>
            <aside className="flex flex-col gap-3 self-start rounded-2xl border border-line-soft bg-[#F8F8F6] p-6 lg:sticky lg:top-[140px]">
              <span className="text-base font-semibold">Need help choosing?</span>
              <span className="text-sm leading-relaxed text-muted">Tell us the job and we’ll suggest the right model and accessories.</span>
              <a
                href={waLink(`Hello Al Faiz, I need advice about: ${title}`)}
                target="_blank"
                rel="noopener"
                className="nudge-host inline-flex min-h-11 items-center gap-2 self-start text-sm font-bold text-accent"
              >
                Talk to an expert
                <Icon name="arrow" size={15} strokeWidth={2.2} className="nudge" />
              </a>
            </aside>
          </div>
        </section>
      )}
    </>
  );
}

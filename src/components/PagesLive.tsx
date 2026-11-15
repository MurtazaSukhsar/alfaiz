'use client';

// Text on the Contact, FAQ, About and industry pages comes from the admin and is read live from Supabase
// (see src/lib/live-content.tsx). The static HTML contains the text from the last build; the live text replaces it.

import Link from 'next/link';
import { FaqBrowser } from '@/components/FaqBrowser';
import { Icon, type IconName } from '@/components/Icons';
import { Breadcrumbs, SectionHead } from '@/components/Section';
import { brandLogo, waLink } from '@/data/site';
import type { Industry } from '@/data/content';
import { useContent } from '@/lib/live-content';

export function ContactLive() {
  const { site } = useContent();
  const cards: { icon: IconName; label: string; lines: { text: string; href?: string }[] }[] = [
    { icon: 'pin', label: 'Showroom', lines: [{ text: site.street }, { text: `${site.city}, ${site.country}` }] },
    { icon: 'phone', label: 'Phone & WhatsApp', lines: [{ text: site.phone, href: site.phoneHref }] },
    {
      icon: 'mail',
      label: 'Email',
      lines: [
        { text: site.email, href: `mailto:${site.email}` },
        { text: site.email2, href: `mailto:${site.email2}` },
      ],
    },
    { icon: 'clock', label: 'Opening hours', lines: [{ text: site.hours }] },
  ];

  return (
    <>
      <section className="border-b border-line bg-white">
        <div className="wrap flex flex-col gap-3 pb-10 pt-6">
          <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Contact' }]} />
          <h1 className="text-[clamp(32px,4.4vw,52px)] font-extrabold leading-[1.04] tracking-[-0.02em]">Visit or contact us</h1>
          <p className="max-w-[640px] text-base leading-relaxed text-muted">
            Send a product list, ask about a model or come to the showroom in Sharjah. WhatsApp is the fastest way to get a quote.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="wrap grid gap-5 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
          <div className="flex flex-col gap-4">
            {cards.map((c) => (
              <div key={c.label} className="card flex gap-4 p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-[10px] bg-accent-soft text-accent">
                  <Icon name={c.icon} size={20} />
                </span>
                <div className="flex flex-col gap-1">
                  <span className="eyebrow text-muted">{c.label}</span>
                  {c.lines.map((l) =>
                    l.href ? (
                      <a key={l.text} href={l.href} className="text-base font-medium hover:text-accent">
                        {l.text}
                      </a>
                    ) : (
                      <span key={l.text} className="text-base">
                        {l.text}
                      </span>
                    ),
                  )}
                </div>
              </div>
            ))}
            <div className="flex flex-wrap gap-3 pt-1">
              <a href={waLink()} target="_blank" rel="noopener" className="btn btn-primary">
                WhatsApp us
                <span className="btn-chev">
                  <Icon name="chev" size={16} strokeWidth={2.2} />
                </span>
              </a>
              <a href={site.mapsUrl} target="_blank" rel="noopener" className="btn btn-light">
                Get directions
                <span className="btn-chev">
                  <Icon name="chev" size={16} strokeWidth={2.2} />
                </span>
              </a>
            </div>
          </div>
          <div className="card min-h-[420px] overflow-hidden">
            <iframe
              title="Map showing Al Faiz Electric & Hardware in Industrial Area 1, Sharjah"
              src={site.mapEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="size-full min-h-[420px] border-0"
            />
          </div>
        </div>
      </section>
    </>
  );
}

const focus = [
  { title: 'Air compressors & fittings', text: 'Complete solutions for industrial and commercial use, from Italian ABAC, FIAC and AIRI units to Shamal twin-motor compressors.', href: '/collections/air-compressors/' },
  { title: 'SS & GI mesh', text: 'Strong, long-lasting stainless steel and galvanized iron mesh for construction, marine and oilfield projects.', href: '/collections/mesh/' },
  { title: 'Fasteners', text: 'Bolts, nuts, screws, anchors and washers for heavy-duty applications.', href: '/collections/fastners/' },
  { title: 'Power tools', text: 'Professional-grade tools for contractors, workshops and fabrication companies.', href: '/collections/power-tools/' },
];

const reasons = [
  'Recognised supplier in the UAE and GCC',
  'Strong client base across many industries and countries',
  'Competitive prices with no compromise on quality',
  'Partnerships with trusted international brands',
  'Long-term relationships built on service, trust and reliability',
];

export function AboutLive({ brandCollections }: { brandCollections: number }) {
  const { site, brandStrip, industries } = useContent();
  const stats = [
    { n: String(site.since), l: 'Supplying industry since' },
    { n: '24/7', l: 'Quotes on WhatsApp' },
    { n: String(brandStrip.length), l: 'Global brands' },
    { n: String(site.exportCountries.length), l: 'Export countries' },
  ];
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        <img src="/images/non-sparking.jpg" alt="" className="absolute inset-0 size-full object-cover opacity-35" />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(17,19,21,.95),rgba(17,19,21,.6))]" />
        <div className="wrap relative flex flex-col gap-5 py-20 sm:py-24">
          <div className="[&_a]:text-[#D5D8DC] [&_span]:text-white [&_nav]:text-[#C9CCD1]">
            <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'About us' }]} />
          </div>
          <span className="eyebrow text-accent-bright">About Al Faiz</span>
          <h1 className="max-w-[820px] text-[clamp(36px,5.4vw,68px)] font-extrabold uppercase leading-[1] tracking-[-0.01em]">
            Trusted industrial supplier in the UAE &amp; GCC
          </h1>
          <p className="max-w-[640px] text-lg leading-relaxed text-[#D5D8DC]">
            Since {site.since}, Al Faiz Electric &amp; Hardware has supported industries across the UAE with reliable tools, hardware and materials —
            earning the trust of companies in construction, contracting, marine, oil &amp; gas, fabrication and automotive.
          </p>
        </div>
      </section>

      <section className="border-b border-line bg-white">
        <div className="wrap grid grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.l} className="flex flex-col gap-1 py-7 pr-4">
              <span className="text-[40px] font-extrabold leading-none tracking-[-0.02em]">{s.n}</span>
              <span className="text-sm text-muted">{s.l}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="py-24">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="reveal flex flex-col gap-5 lg:col-span-5">
            <span className="eyebrow text-accent">Our story</span>
            <h2 className="text-[clamp(28px,3.2vw,40px)] font-bold leading-[1.1] tracking-[-0.02em]">Quality products, fair pricing, dependable service.</h2>
            <p className="text-[17px] leading-relaxed text-ink-2">
              We supply contractors, workshops and facilities across the Emirates, and export across the GCC and Africa.
              Our reach goes beyond the UAE, with clients in {site.exportCountries.slice(0, -1).join(', ')} and {site.exportCountries.at(-1)}.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/collections/all/" className="btn btn-primary">
                Browse products
                <span className="btn-chev">
                  <Icon name="chev" size={16} strokeWidth={2.2} />
                </span>
              </Link>
              <a href={waLink()} target="_blank" rel="noopener" className="btn btn-light">
                Talk to sales
                <span className="btn-chev">
                  <Icon name="chev" size={16} strokeWidth={2.2} />
                </span>
              </a>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            {focus.map((f) => (
              <Link key={f.title} href={f.href} className="card lift reveal flex flex-col gap-3 p-6 text-ink">
                <span className="text-[15px] font-bold uppercase tracking-[0.04em]">{f.title}</span>
                <span className="text-[15px] leading-relaxed text-muted">{f.text}</span>
                <Icon name="arrow" strokeWidth={2} className="nudge mt-auto text-accent" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-white py-[88px]">
        <div className="wrap">
          <SectionHead title="Why Work With Us" />
          <ul className="mx-auto grid max-w-[980px] gap-4 sm:grid-cols-2">
            {reasons.map((r) => (
              <li key={r} className="reveal flex items-start gap-3.5 rounded-2xl border border-line-soft bg-[#F8F8F6] p-5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
                  <Icon name="check" size={16} strokeWidth={2.4} />
                </span>
                <span className="pt-1 text-[15px] font-medium leading-relaxed">{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-24">
        <div className="wrap">
          <SectionHead title="Industries We Serve" intro="High-quality hardware, tools, industrial supplies and safety products for businesses across many industries." />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {industries.map((it) => (
              <li key={it.title} className="reveal flex flex-col gap-3 rounded-2xl bg-white p-6 ring-1 ring-line-soft">
                <span className="grid size-10 place-items-center rounded-full bg-accent-soft text-accent">
                  <Icon name={it.icon as IconName} size={19} />
                </span>
                <span className="text-[16px] font-semibold">{it.title}</span>
                <span className="text-[14.5px] leading-relaxed text-muted">{it.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line bg-white py-24">
        <div className="wrap">
          <SectionHead title="Brands We Supply" intro={`${brandCollections} brand collections in our catalog.`} />
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
            {brandStrip.map((b) => (
              <li key={b.handle}>
                <Link href={`/collections/${b.handle}/`} className="card lift grid h-24 place-items-center p-4" aria-label={`Shop ${b.name} products`}>
                  <img src={brandLogo(b.handle, brandStrip)} alt={b.name} className="max-h-10 w-auto max-w-full object-contain" loading="lazy" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

export function FaqPageLive() {
  const { faqGroups } = useContent();
  const count = faqGroups.reduce((n, g) => n + g.items.length, 0);
  return (
    <div className="footer-gradient-light">
      <div className="wrap pb-16 pt-6 sm:pb-20">
        <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'FAQ' }]} />
        <div className="mb-8 mt-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-3 sm:mb-10">
          <div className="flex flex-col gap-2">
            <span className="eyebrow text-accent">Help centre</span>
            <h1 className="text-[clamp(32px,4.4vw,52px)] font-semibold leading-[1.04] tracking-[-0.035em]">Questions? Answered.</h1>
          </div>
          <p className="max-w-[360px] text-[15px] leading-relaxed text-ink-2">
            {count} quick answers on ordering, delivery, payment and products — pick a topic below.
          </p>
        </div>
        <FaqBrowser groups={faqGroups} />
      </div>
    </div>
  );
}

export function IndustryHeroLive({ slug, titles, fallback }: { slug: string; titles: Record<string, string>; fallback: Industry }) {
  const { industries } = useContent();
  const it = industries.find((i) => i.slug === slug) ?? fallback;
  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <img src={it.image} alt="" className="absolute inset-0 -z-10 size-full object-cover opacity-45" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(17,19,21,.92)_0%,rgba(17,19,21,.7)_55%,rgba(17,19,21,.35)_100%)]" />
        <div className="wrap flex flex-col gap-5 pb-12 pt-6 sm:pb-16">
          <div className="[&_a]:text-white/75! [&_a:hover]:text-white! [&_li]:text-white/60! [&_span]:text-white!">
            <Breadcrumbs items={[{ href: '/', label: 'Home' }, { href: '/#ind-title', label: 'Industries' }, { label: it.title }]} />
          </div>
          <div className="flex max-w-[680px] flex-col gap-4 pt-4">
            <span className="eyebrow text-white/70">Industry</span>
            <h1 className="text-[clamp(32px,4.4vw,54px)] font-extrabold leading-[1.04] tracking-[-0.02em]">{it.title}</h1>
            <p className="text-[16px] leading-relaxed text-white/80 sm:text-[17px]">
              {it.text} Tell us what your team needs — we reply with price, stock and delivery.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <a href={waLink(`Hello Al Faiz, we work in ${it.title.toLowerCase()} and would like a quote for:`)} target="_blank" rel="noopener" className="pill pill-lg pill-white fx">
                Get a quote
                <span className="pill-dot">
                  <Icon name="arrow" size={15} strokeWidth={2.4} />
                </span>
              </a>
              <Link href="/pages/bulk-special-product-request/" className="pill pill-lg bg-white/10 text-white ring-1 ring-white/25 hover:bg-white/20">
                Bulk &amp; special request
              </Link>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            {it.cats.map((h) => {
              const c = titles[h] ? { title: titles[h] } : null;
              return c ? (
                <Link key={h} href={`/collections/${h}/`} className="inline-flex h-9 items-center rounded-md bg-white/10 px-3 text-[13.5px] font-medium ring-1 ring-white/15 transition hover:bg-white hover:text-ink">
                  {c.title}
                </Link>
              ) : null;
            })}
          </div>
        </div>
      </section>

    </>
  );
}

export function OtherIndustriesLive({ slug }: { slug: string }) {
  const { industries } = useContent();
  const others = industries.filter((x) => x.slug !== slug);
  return (
    <>
      <section className="border-t border-line bg-white py-12">
        <div className="wrap flex flex-col gap-5">
          <h2 className="text-xl font-bold tracking-[-0.02em]">Other industries we serve</h2>
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/industries/${o.slug}/`} className="group flex h-full flex-col overflow-hidden rounded-[10px] ring-1 ring-line-soft transition hover:ring-accent/40">
                  <span className="relative aspect-[4/3] overflow-hidden bg-chip">
                    <img src={o.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105" />
                  </span>
                  <span className="p-2.5 text-[13.5px] font-semibold leading-tight text-ink">{o.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

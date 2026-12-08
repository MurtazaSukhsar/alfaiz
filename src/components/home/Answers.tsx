import Link from 'next/link';
import type { ReactNode } from 'react';
import { brandStrip, reviews, site } from '@/data/site';
import { getPost } from '@/lib/blog';
import { products } from '@/lib/catalog';
import { Icon } from '../Icons';

/*
 * Two plain-text home sections written for search engines and AI answers as much as for people:
 *  - HomeIntro: a short "who we are / who we supply" answer near the top of the page
 *  - HomeGuides: quick answers to common buying questions, each linking to the full blog guide
 */

const roundDown = (n: number) => (n >= 100 ? Math.floor(n / 50) * 50 : n);

export function HomeIntro() {
  const exportList = site.exportCountries.length > 1 ? `${site.exportCountries.slice(0, -1).join(', ')} and ${site.exportCountries.at(-1)}` : site.exportCountries.join('');
  const review = [...reviews].sort((a, b) => b.text.length - a.text.length)[0];
  const facts = [
    { k: 'Established', v: String(site.since) },
    { k: 'Showroom', v: `${site.street.replace(/^[\d\s]*S\d+,\s*/, '')}, ${site.city}` },
    { k: 'Products', v: `${roundDown(products.length)}+ tools & supplies` },
    { k: 'Brands', v: `${brandStrip.length} incl. DeWALT & Makita` },
  ];
  const qa: { q: string; a: ReactNode }[] = [
    { q: 'Who do you supply?', a: <>Contractors, workshops, factories, oil &amp; gas and marine sites, and homeowners.</> },
    { q: 'How do I get a price?', a: <>Send your cart or list on WhatsApp or email and we reply with a quote.</> },
    { q: 'Do you deliver outside Sharjah?', a: <>Yes, across the UAE, with export to {exportList}.</> },
    {
      q: 'Are the tools genuine?',
      a: (
        <>
          Yes, original branded tools, e.g.{' '}
          <a href="https://www.dewalt.ae/en-ae/support" target="_blank" rel="noopener" className="font-semibold text-accent hover:underline">
            DeWALT
          </a>
          ,{' '}
          <a href="https://www.bosch-professional.com/" target="_blank" rel="noopener" className="font-semibold text-accent hover:underline">
            Bosch
          </a>{' '}
          and{' '}
          <a href="https://www.milwaukeetool.com/" target="_blank" rel="noopener" className="font-semibold text-accent hover:underline">
            Milwaukee
          </a>
          .
        </>
      ),
    },
  ];
  return (
    <section aria-labelledby="intro-title" className="pt-12 sm:pt-16">
      <div className="wrap grid gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col gap-4 lg:col-span-7">
          <div className="flex flex-col gap-3">
            <span className="eyebrow text-accent">About Al Faiz</span>
            <h2 id="intro-title" className="text-[clamp(24px,2.6vw,34px)] font-semibold leading-[1.1] tracking-[-0.025em]">
              What is Al Faiz Electric &amp; Hardware?
            </h2>
            <p className="text-[16.5px] leading-relaxed text-ink-2">
              <strong className="font-semibold text-ink">{site.name}</strong> is a tools and hardware supplier in {site.city}, UAE, since {site.since}.
            </p>
          </div>
          <p className="rounded-2xl border-l-4 border-accent bg-white px-5 py-4 text-[15px] leading-relaxed text-ink-2 ring-1 ring-line-soft">
            <strong className="block text-[12px] font-semibold uppercase tracking-[0.14em] text-accent">Key takeaway</strong>
            In short: one supplier for tools, welding, mesh and safety gear. Send your list, get a quote.
          </p>
          <div className="grid gap-x-8 gap-y-5 pt-1 sm:grid-cols-2">
            {qa.map((x) => (
              <div key={x.q} className="flex flex-col gap-1.5">
                <h3 className="text-[16px] font-semibold leading-snug text-ink">{x.q}</h3>
                <p className="text-[14.5px] leading-relaxed text-muted">{x.a}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-sm font-semibold">
            <Link href="/pages/about-us/" className="nudge-host inline-flex items-center gap-1.5 text-accent">
              About our company
              <Icon name="arrow" size={14} strokeWidth={2.2} className="nudge" />
            </Link>
            <Link href="/pages/contact/" className="nudge-host inline-flex items-center gap-1.5 text-accent">
              Showroom address &amp; map
              <Icon name="arrow" size={14} strokeWidth={2.2} className="nudge" />
            </Link>
          </div>
        </div>
        <div className="flex flex-col gap-4 self-start lg:col-span-5">
          <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-line-soft">
            <table className="w-full border-collapse text-left">
              <caption className="border-b border-line-soft px-5 py-3 text-left text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">
                Al Faiz at a glance
              </caption>
              <tbody>
                {facts.map((f) => (
                  <tr key={f.k} className="border-t border-line-soft first:border-t-0">
                    <th scope="row" className="w-[34%] px-5 py-3 align-top text-[13px] font-semibold text-muted">
                      {f.k}
                    </th>
                    <td className="px-5 py-3 text-[14.5px] font-semibold leading-snug text-ink">{f.v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {review && (
            <figure className="rounded-2xl bg-ink px-5 py-4 text-white">
              <blockquote className="text-[16px] font-medium leading-snug">“{review.text.replace(/\.$/, '')}.”</blockquote>
              <figcaption className="mt-2 text-[13px] text-white/60">— {review.name}, customer review</figcaption>
            </figure>
          )}
        </div>
      </div>
    </section>
  );
}

const DEALER_LINKS: { href: string; title: string; note: string }[] = [
  { href: '/collections/dewalt/', title: 'DeWALT dealers in UAE', note: 'Drills, grinders, saws and cordless kits' },
  { href: '/collections/makita/', title: 'Makita dealers in UAE', note: 'Power tools and cordless batteries' },
  { href: '/pages/kiswel-welding-rods-uae/', title: 'Kiswel welding rods in UAE', note: 'E6013 and E7018 electrodes' },
  { href: '/pages/golden-bridge-welding-rods-uae/', title: 'Golden Bridge welding rods in UAE', note: 'E6013 electrodes' },
  { href: '/collections/mesh/', title: 'Wire mesh suppliers in UAE', note: 'GI, PVC and stainless steel mesh' },
];

export function HomeDealers() {
  return (
    <section aria-labelledby="dealers-title" className="pt-12 sm:pt-16">
      <div className="wrap">
        <div className="mb-6 flex max-w-[640px] flex-col gap-2 sm:mb-8">
          <span className="eyebrow text-accent">Brands we supply</span>
          <h2 id="dealers-title" className="text-[clamp(26px,3vw,38px)] font-semibold leading-[1.08] tracking-[-0.025em]">
            DeWALT, Makita and welding rod suppliers in the UAE
          </h2>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DEALER_LINKS.map((d) => (
            <li key={d.href}>
              <Link href={d.href} className="flex h-full flex-col gap-1 rounded-2xl bg-white px-5 py-4 ring-1 ring-line-soft transition hover:ring-accent">
                <span className="text-[16px] font-semibold leading-snug text-ink">{d.title}</span>
                <span className="text-[14px] leading-relaxed text-muted">{d.note}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const GUIDES: { q: string; a: string; slug: string; label: string }[] = [
  { q: 'E6013 or E7018 welding rod?', a: 'E6013 for gates and light work; E7018 for structural welds.', slug: 'e6013-vs-e7018-welding-rods', label: 'E6013 vs E7018 welding rods' },
  { q: 'Which binding wire for rebar?', a: '18 gauge for most jobs; 16 gauge for heavy cages.', slug: 'binding-wire-guide-rebar', label: 'binding wire for rebar' },
  { q: 'Which wire mesh do I need?', a: 'Welded for fencing, woven for filters, chain link for sites.', slug: 'wire-mesh-types-guide', label: 'wire mesh types' },
  { q: 'SDS Plus or SDS Max?', a: 'SDS Plus up to 28 mm holes; SDS Max for big holes and breaking.', slug: 'sds-plus-vs-sds-max', label: 'SDS Plus vs SDS Max' },
  { q: 'When do I need non-sparking tools?', a: 'Anywhere flammable gas, vapour or dust may be present.', slug: 'non-sparking-tools-guide', label: 'non-sparking tools' },
];

export function HomeGuides() {
  const rows = GUIDES.filter((g) => getPost(g.slug));
  if (!rows.length) return null;
  return (
    <section aria-labelledby="guides-title" className="pt-12 sm:pt-16">
      <div className="wrap">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 sm:mb-8">
          <div className="flex max-w-[640px] flex-col gap-2">
            <span className="eyebrow text-accent">Buying guides</span>
            <h2 id="guides-title" className="text-[clamp(26px,3vw,38px)] font-semibold leading-[1.08] tracking-[-0.025em]">
              Which tool do you need for the job?
            </h2>
            <p className="text-[15px] leading-relaxed text-muted">
              Quick answers to the questions we hear most.
            </p>
          </div>
          <Link href="/blog/" className="nudge-host inline-flex h-10 items-center gap-1.5 text-sm font-semibold text-accent">
            Read all buying guides
            <Icon name="arrow" size={15} strokeWidth={2.2} className="nudge" />
          </Link>
        </div>
        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-line-soft">
          <table className="w-full border-collapse text-left">
            <thead className="hidden bg-chip/60 text-[12px] font-semibold uppercase tracking-[0.14em] text-muted md:table-header-group">
              <tr>
                <th scope="col" className="px-5 py-3 md:w-[30%]">Question</th>
                <th scope="col" className="px-5 py-3">Quick answer</th>
                <th scope="col" className="px-5 py-3 md:w-[14%]">Guide</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((g) => (
                <tr key={g.slug} className="flex flex-col gap-1.5 border-t border-line-soft px-5 py-4 first:border-t-0 md:table-row md:px-0 md:py-0">
                  <th scope="row" className="text-[15px] font-semibold leading-snug text-ink md:px-5 md:py-4 md:align-top">
                    {g.q}
                  </th>
                  <td className="text-[14.5px] leading-relaxed text-ink-2 md:px-5 md:py-4 md:align-top">{g.a}</td>
                  <td className="md:px-5 md:py-4 md:align-top">
                    <Link href={`/blog/${g.slug}/`} className="text-[14px] font-semibold text-accent hover:underline">
                      Read guide<span className="sr-only"> on {g.label}</span>
                      <Icon name="arrow" size={13} strokeWidth={2.2} className="ml-1 inline-block align-[-1px]" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

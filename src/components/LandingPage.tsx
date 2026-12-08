import Link from 'next/link';
import { ProductGrid } from '@/components/ProductCard';
import { Breadcrumbs, JsonLd } from '@/components/Section';
import { site } from '@/data/site';
import { products, toCard } from '@/lib/catalog';

export type Landing = {
  path: string; // e.g. /pages/kiswel-welding-rods-uae/
  h1: string;
  intro: string;
  /** a product is listed when its handle contains any of these */
  match: string[];
  sections: { heading: string; paragraphs: string[] }[];
  faqs: { q: string; a: string }[];
  related: [string, string][];
};

/** Search landing page: H1 + copy + live product grid + FAQ (with FAQPage schema). Content lives in src/data/landings.ts. */
export function LandingPage({ l }: { l: Landing }) {
  const list = products.filter((p) => l.match.some((m) => p.handle.includes(m))).sort((a, b) => a.handle.localeCompare(b.handle));
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${site.url}/` },
            { '@type': 'ListItem', position: 2, name: l.h1, item: `${site.url}${l.path}` },
          ],
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: l.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
        }}
      />
      <section className="border-b border-line bg-white">
        <div className="wrap flex flex-col gap-5 pb-10 pt-6">
          <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: l.h1 }]} />
          <div className="flex max-w-[760px] flex-col gap-3">
            <h1 className="text-[clamp(30px,4.2vw,50px)] font-extrabold leading-[1.06] tracking-[-0.02em]">{l.h1}</h1>
            <p className="text-base leading-relaxed text-muted">{l.intro}</p>
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="wrap">
          <ProductGrid items={list.map((p) => toCard(p))} eagerFirst={4} />
        </div>
      </section>

      <section className="border-t border-line bg-white py-14">
        <div className="wrap">
          <div className="mx-auto flex max-w-[820px] flex-col gap-8">
            {l.sections.map((s) => (
              <div key={s.heading}>
                <h2 className="mb-3 text-[clamp(22px,2.4vw,30px)] font-bold tracking-[-0.02em]">{s.heading}</h2>
                <div className="flex flex-col gap-3 text-base leading-relaxed text-muted">
                  {s.paragraphs.map((t) => (
                    <p key={t}>{t}</p>
                  ))}
                </div>
              </div>
            ))}
            <div className="flex flex-col gap-5">
              <h2 className="text-[clamp(22px,2.4vw,30px)] font-bold tracking-[-0.02em]">Frequently asked questions</h2>
              {l.faqs.map((f) => (
                <div key={f.q}>
                  <h3 className="font-semibold">{f.q}</h3>
                  <p className="mt-1 text-muted">{f.a}</p>
                </div>
              ))}
            </div>
            <p className="text-sm font-semibold">
              Related:{' '}
              {l.related.map(([href, label], n) => (
                <span key={href}>
                  {n > 0 && ' · '}
                  <Link href={href} className="text-accent underline-offset-2 hover:underline">
                    {label}
                  </Link>
                </span>
              ))}
            </p>
            <p className="rounded-2xl bg-[#F8F8F6] p-5 text-sm leading-relaxed text-muted">
              Need a quote or bulk pricing? Add the items to your quote list or call {site.phone} (Sharjah). We supply contractors, fabricators and traders across the UAE.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

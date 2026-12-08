import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CollectionView } from '@/components/CollectionView';
import { Breadcrumbs, JsonLd } from '@/components/Section';
import { brandLogo, brandStrip, site } from '@/data/site';
import { collections, facetsFor, getCollection, productsIn, collapseGroups, toListItem } from '@/lib/catalog';
import { guidesFor } from '@/lib/blog';
import { PostCard } from '@/components/BlogCard';
import { collectionSeo } from '@/data/seo';
import Link from 'next/link';

type Params = { params: Promise<{ handle: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ handle: 'all' }, ...collections.map((c) => ({ handle: c.handle }))];
}

function info(handle: string) {
  if (handle === 'all') {
    return {
      title: 'All Products',
      kind: 'all' as const,
      html: '',
      intro: 'Every tool, machine and supply we list — filter by brand or category, or search for a model number.',
    };
  }
  const c = getCollection(handle);
  if (!c) return null;
  const firstPara = c.html.match(/<p>([\s\S]*?)<\/p>/)?.[1]?.replace(/<[^>]+>/g, '').trim() ?? '';
  return {
    title: c.title,
    kind: c.kind,
    html: c.html,
    intro:
      firstPara.length > 40
        ? firstPara
        : c.kind === 'brand'
          ? `Genuine ${c.title} tools and equipment, supplied across the UAE.`
          : `${c.title} from leading brands, supplied across the UAE.`,
  };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { handle } = await params;
  const i = info(handle);
  if (!i) return {};
  // brands people search for: "DeWALT UAE", "dewalt tools sharjah"; categories: "power tools uae", "<type> supplier sharjah"
  const brands = i.kind === 'category' ? facetsFor(productsIn(handle)).brands.slice(0, 3).map((b) => b.title) : [];
  const title =
    handle === 'all'
      ? 'All Products'
      : i.kind === 'brand'
        ? `${i.title} Tools in UAE — Sharjah Supplier`
        : brands.length >= 2
          ? `${i.title} in UAE — ${brands.join(', ')}`
          : `${i.title} Supplier in UAE`;
  const seo = collectionSeo[handle];
  return {
    title: seo?.title ?? title,
    description: seo?.description ?? i.intro.slice(0, 160),
    alternates: { canonical: `/collections/${handle}/` },
    openGraph: { title: seo?.title ?? title, description: seo?.description ?? i.intro.slice(0, 160), url: `/collections/${handle}/` },
  };
}

export default async function CollectionPage({ params }: Params) {
  const { handle } = await params;
  const i = info(handle);
  if (!i) notFound();

  const seo = collectionSeo[handle];
  const list = productsIn(handle);
  const facets = facetsFor(list);
  const hasLogo = brandStrip.some((b) => b.handle === handle);
  const guides = handle === 'all' ? [] : guidesFor({ strong: [`/collections/${handle}/`], weak: list.map((p) => `/products/${p.handle}/`) }, 3);

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${site.url}/` },
            { '@type': 'ListItem', position: 2, name: i.title, item: `${site.url}/collections/${handle}/` },
          ],
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: i.title,
          description: i.intro.slice(0, 200),
          url: `${site.url}/collections/${handle}/`,
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: list.length,
            itemListElement: list.slice(0, 24).map((p, n) => ({ '@type': 'ListItem', position: n + 1, url: `${site.url}/products/${p.handle}/`, name: p.name })),
          },
        }}
      />
      {seo?.faqs && seo.faqs.length > 0 && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: seo.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
          }}
        />
      )}
      <section className="border-b border-line bg-white">
        <div className="wrap flex flex-col gap-5 pb-10 pt-6">
          <Breadcrumbs items={[{ href: '/', label: 'Home' }, ...(handle === 'all' ? [] : [{ href: '/collections/all/', label: 'Products' }]), { label: i.title }]} />
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex max-w-[720px] flex-col gap-3">
              <span className="eyebrow text-accent">{i.kind === 'brand' ? 'Brand' : i.kind === 'all' ? 'Catalog' : 'Category'}</span>
              <h1 className="text-[clamp(32px,4.4vw,52px)] font-extrabold leading-[1.04] tracking-[-0.02em]">
                {i.title}
                {i.kind !== 'all' && <span className="text-muted">{i.kind === 'brand' ? ' tools in the UAE' : ' in the UAE'}</span>}
              </h1>
              <p className="line-clamp-3 text-base leading-relaxed text-muted">{i.intro}</p>
            </div>
            {hasLogo && (
              <span className="grid h-24 w-56 place-items-center rounded-2xl border border-line bg-white p-4">
                <img src={brandLogo(handle)} alt={`${i.title} logo`} className="max-h-14 w-auto object-contain" />
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="wrap">
          <CollectionView key={handle} items={collapseGroups(list.map(toListItem))} brandFacets={facets.brands} categoryFacets={facets.categories} live={{ collection: handle }} />
        </div>
      </section>

      {seo?.guide && (
        <section className="border-t border-line bg-white py-14">
          <div className="wrap">
            <div className="mx-auto max-w-[820px]">
              <h2 className="mb-4 text-[clamp(22px,2.4vw,30px)] font-bold tracking-[-0.02em]">{seo.guide.heading}</h2>
              <div className="flex flex-col gap-4 text-base leading-relaxed text-muted">
                {seo.guide.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              {seo.faqs && seo.faqs.length > 0 && (
                <div className="mt-8 flex flex-col gap-5">
                  <h3 className="text-lg font-bold">Frequently asked questions</h3>
                  {seo.faqs.map((f) => (
                    <div key={f.q}>
                      <h4 className="font-semibold">{f.q}</h4>
                      <p className="mt-1 text-muted">{f.a}</p>
                    </div>
                  ))}
                </div>
              )}
              {seo.links && seo.links.length > 0 && (
                <p className="mt-6 text-sm font-semibold">
                  See also:{' '}
                  {seo.links.map(([href, label], n) => (
                    <span key={href}>
                      {n > 0 && ' · '}
                      <Link href={href} className="text-accent underline-offset-2 hover:underline">
                        {label}
                      </Link>
                    </span>
                  ))}
                </p>
              )}
              {seo.related && seo.related.length > 0 && (
                <p className="mt-8 text-sm font-semibold">
                  Related:{' '}
                  {seo.related.map(([h, label], n) => (
                    <span key={h}>
                      {n > 0 && ' · '}
                      <Link href={`/collections/${h}/`} className="text-accent underline-offset-2 hover:underline">
                        {label}
                      </Link>
                    </span>
                  ))}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {guides.length > 0 && (
        <section className="border-t border-line bg-[#F8F8F6] py-14">
          <div className="wrap">
            <h2 className="mb-6 text-[clamp(22px,2.4vw,30px)] font-bold tracking-[-0.02em]">Guides &amp; advice</h2>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {guides.map((g) => (
                <li key={g.slug}>
                  <PostCard p={g} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {i.html && i.html.length > 300 && (
        <section className="border-t border-line bg-white py-14">
          <div className="wrap">
            <details className="group mx-auto max-w-[820px]">
              <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-4 text-lg font-bold">
                About {i.title}
                <span className="text-sm font-semibold text-accent group-open:hidden">Read more</span>
                <span className="hidden text-sm font-semibold text-accent group-open:inline">Show less</span>
              </summary>
              <div className="prose-af mt-4" dangerouslySetInnerHTML={{ __html: i.html }} />
            </details>
          </div>
        </section>
      )}
    </>
  );
}

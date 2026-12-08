import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CollectionView } from '@/components/CollectionView';
import { IndustryHeroLive, OtherIndustriesLive } from '@/components/PagesLive';
import { JsonLd } from '@/components/Section';
import { industries, site } from '@/data/site';
import { collections, facetsFor, products, collapseGroups, toListItem } from '@/lib/catalog';

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return industries.map((i) => ({ slug: i.slug }));
}

const find = (slug: string) => industries.find((i) => i.slug === slug);

/** Products tagged with this industry in Supabase; until some are tagged, products from its usual categories. */
function productsFor(slug: string) {
  const it = find(slug)!;
  const tagged = products.filter((p) => p.industries?.includes(slug));
  if (tagged.length) return tagged;
  const cats: readonly string[] = it.cats;
  return products.filter((p) => p.collections.some((c) => cats.includes(c)));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const it = find(slug);
  if (!it) return {};
  return {
    title: `Tools & Supplies for ${it.title}`,
    description: `${it.text} Genuine brands, supplied across the UAE — send your list for a quote.`,
    alternates: { canonical: `/industries/${slug}/` },
  };
}

export default async function IndustryPage({ params }: Params) {
  const { slug } = await params;
  const it = find(slug);
  if (!it) notFound();

  const list = productsFor(slug);
  const facets = facetsFor(list);
  const titles = Object.fromEntries(collections.map((c) => [c.handle, c.title]));

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${site.url}/` },
            { '@type': 'ListItem', position: 2, name: 'Industries', item: `${site.url}/#ind-title` },
            { '@type': 'ListItem', position: 3, name: it.title, item: `${site.url}/industries/${slug}/` },
          ],
        }}
      />

      <IndustryHeroLive slug={slug} titles={titles} fallback={it} />

      <section className="py-10">
        <div className="wrap">
          <CollectionView items={collapseGroups(list.map(toListItem))} brandFacets={facets.brands} categoryFacets={facets.categories} live={{ industry: slug }} />
        </div>
      </section>

      <OtherIndustriesLive slug={slug} />
    </>
  );
}

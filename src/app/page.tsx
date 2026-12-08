import type { Metadata } from 'next';
import { BrandMarquee, Categories, Edit, Faq, Featured, Hero, Industries, Testimonials, TrustStrip } from '@/components/home/Sections';
import { HomeDealers, HomeGuides, HomeIntro } from '@/components/home/Answers';
import { JsonLd } from '@/components/Section';
import { faqs, site } from '@/data/site';
import { storeSchema } from '@/data/schema';
import { syncedAt } from '@/lib/catalog';

const TITLE = 'Tools & Hardware Supplier in UAE | Al Faiz Hardware';
const DESCRIPTION = `Power tools, air compressors, welding, non-sparking tools and safety gear from DeWALT, Makita, Bosch and Milwaukee. Sharjah supplier to UAE trades since ${site.since}.`;
const SHARE = { url: '/images/hero.jpg', width: 1536, height: 1024, alt: 'Power tools from Al Faiz Hardware' };

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: site.short, locale: 'en_AE', url: '/', title: TITLE, description: DESCRIPTION, images: [SHARE] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

export default function Home() {
  const home = `${site.url}/`;
  const store = { '@id': `${site.url}/#store` };
  return (
    <>
      <JsonLd data={storeSchema()} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebSite',
              '@id': `${site.url}/#website`,
              name: site.name,
              alternateName: site.short,
              url: home,
              inLanguage: 'en-AE',
              publisher: store,
              potentialAction: {
                '@type': 'SearchAction',
                target: { '@type': 'EntryPoint', urlTemplate: `${site.url}/search/?q={search_term_string}` },
                'query-input': 'required name=search_term_string',
              },
            },
            {
              '@type': 'WebPage',
              '@id': `${home}#webpage`,
              url: home,
              name: TITLE,
              description: DESCRIPTION,
              inLanguage: 'en-AE',
              isPartOf: { '@id': `${site.url}/#website` },
              about: store,
              publisher: store,
              primaryImageOfPage: { '@type': 'ImageObject', url: `${site.url}${SHARE.url}`, width: SHARE.width, height: SHARE.height },
              ...(syncedAt ? { dateModified: syncedAt } : {}),
              breadcrumb: { '@id': `${home}#breadcrumb` },
            },
            {
              '@type': 'BreadcrumbList',
              '@id': `${home}#breadcrumb`,
              itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: home }],
            },
            {
              '@type': 'FAQPage',
              '@id': `${home}#faq`,
              isPartOf: { '@id': `${home}#webpage` },
              mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
            },
          ],
        }}
      />
      <div className="home-canvas">
        <h1 className="sr-only">Al Faiz Electric &amp; Hardware — tools and hardware supplier in UAE</h1>
        <Hero />
        <TrustStrip />
        {/* below the fold: rendered lazily by the browser (see .cv-auto). Products first, then the "About Al Faiz" answers. */}
        {[BrandMarquee, Categories, Featured, HomeDealers, HomeIntro, Edit, Industries, HomeGuides, Testimonials, Faq].map((S, i) => (
          <div key={i} className="cv-auto">
            <S />
          </div>
        ))}
      </div>
    </>
  );
}

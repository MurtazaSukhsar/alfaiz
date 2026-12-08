import type { Metadata } from 'next';
import { Breadcrumbs, JsonLd } from '@/components/Section';
import { posts } from '@/lib/blog';
import { BlogListLive } from '@/components/BlogLive';
import { site } from '@/data/site';

export const metadata: Metadata = {
  title: 'Blog — Tool Guides & Advice',
  description: 'Buying guides and practical advice on power tools, air compressors, non-sparking tools, welding and site equipment from Al Faiz Hardware in the UAE.',
  alternates: { canonical: '/blog/' },
};

export default function BlogPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: `${site.short} Blog`,
          url: `${site.url}/blog/`,
          blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${site.url}/blog/${p.slug}/`, datePublished: p.date })),
        }}
      />
      <div className="footer-gradient-light">
        <div className="wrap pb-16 pt-6 sm:pb-20">
          <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Blog' }]} />
          <div className="mb-8 mt-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-3 sm:mb-10">
            <div className="flex flex-col gap-2">
              <span className="eyebrow text-accent">Blog</span>
              <h1 className="text-[clamp(32px,4.4vw,52px)] font-semibold leading-[1.04] tracking-[-0.035em]">Tool guides &amp; advice</h1>
            </div>
            <p className="max-w-[380px] text-[15px] leading-relaxed text-ink-2">Practical buying guides from our team — so you order the right tool the first time.</p>
          </div>

          <BlogListLive initial={posts} />
        </div>
      </div>
    </>
  );
}

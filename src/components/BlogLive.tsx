'use client';

// Live blog: the pages are built with the articles that existed at build time (complete HTML for Google), then the
// browser swaps in the current articles from Supabase. New articles, edits and unpublished articles therefore show
// on the website within a couple of minutes of saving in the admin — no rebuild needed.

import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { Icon } from './Icons';
import { PostCard, PostMeta } from './BlogCard';
import { livePosts } from '@/lib/live-posts';
import type { Post } from '@/lib/post-format';
import { site, waLink } from '@/data/site';

function useLivePosts() {
  const [list, setList] = useState<Post[] | null>(null);
  useEffect(() => {
    let alive = true;
    livePosts().then(
      (v) => alive && setList(v),
      () => {},
    );
    return () => {
      alive = false;
    };
  }, []);
  return list;
}

/* ---------------------------------------------------------------- /blog/ list */

export function BlogListLive({ initial }: { initial: Post[] }) {
  const list = useLivePosts() ?? initial;
  const [first, ...rest] = list;
  if (!first)
    return (
      <div className="rounded-lg bg-white p-10 text-center ring-1 ring-line-soft">
        <p className="text-[17px] font-semibold">New articles are on the way.</p>
        <p className="mt-2 text-[15px] text-muted">Meanwhile, ask us anything about tools on WhatsApp.</p>
        <a href={waLink()} target="_blank" rel="noopener" className="pill pill-lg mt-5 inline-flex bg-ink text-white hover:bg-accent">
          Talk to an expert
        </a>
      </div>
    );
  return (
    <>
      <Link href={`/blog/${first.slug}/`} className="group grid overflow-hidden rounded-lg bg-white ring-1 ring-line-soft transition hover:ring-ink/20 lg:grid-cols-[1.15fr_1fr]">
        <span className="relative block aspect-[16/9] overflow-hidden bg-chip lg:aspect-auto lg:min-h-[380px]">
          {first.cover && <img src={first.cover} alt="" className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-[1.03]" />}
        </span>
        <span className="flex flex-col justify-center gap-3 p-6 sm:p-10">
          <PostMeta date={first.date} html={first.html} tags={first.tags} />
          <span className="text-[clamp(24px,2.6vw,34px)] font-bold leading-[1.12] tracking-[-0.025em] text-ink">{first.title}</span>
          <span className="text-[15.5px] leading-relaxed text-ink-2">{first.excerpt}</span>
          <span className="nudge-host mt-2 inline-flex items-center gap-2 text-sm font-bold text-accent">
            Read article
            <Icon name="arrow" size={15} strokeWidth={2.2} className="nudge" />
          </span>
        </span>
      </Link>
      {rest.length > 0 && (
        <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => (
            <li key={p.slug}>
              <PostCard p={p} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/* ---------------------------------------------------------------- article body on a built page */

/** The article text of a page that was built: replaced by the saved version if it was edited after the build. */
export function LivePostBody({ slug, html, updatedAt }: { slug: string; html: string; updatedAt: string }) {
  const list = useLivePosts();
  const now = list?.find((p) => p.slug === slug);
  const body = now && now.updatedAt !== updatedAt ? now.html : html;
  return <div className="prose-af prose-blog min-w-0" dangerouslySetInnerHTML={{ __html: body }} />;
}

/* ---------------------------------------------------------------- article published after the last build */

/** Shown by the 404 page for /blog/<slug>/ addresses that weren't built yet: the article is loaded from Supabase. */
export function LivePostPage({ fallback }: { fallback: ReactNode }) {
  const list = useLivePosts();
  const [slug, setSlug] = useState('');
  useEffect(() => setSlug(decodeURIComponent(window.location.pathname.split('/')[2] || '')), []);
  const p = list?.find((x) => x.slug === slug);

  useEffect(() => {
    if (!p) return;
    document.title = `${p.title} | Al Faiz Hardware`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', p.excerpt);
    document.querySelector('meta[name="robots"]')?.remove();
  }, [p]);

  if (!list || !slug) return <div className="min-h-[60vh]" />;
  if (!p) return <>{fallback}</>;
  const more = list.filter((x) => x.slug !== p.slug).slice(0, 3);
  return (
    <>
      <article>
        <header className="footer-gradient-light">
          <div className="wrap pb-8 pt-6 sm:pb-10">
            <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
              <Link href="/" className="hover:text-ink">
                Home
              </Link>
              <span className="mx-1.5">/</span>
              <Link href="/blog/" className="hover:text-ink">
                Blog
              </Link>
            </nav>
            <div className="mx-auto mt-8 flex max-w-[820px] flex-col gap-4 sm:mt-10">
              <PostMeta date={p.date} html={p.html} tags={p.tags} />
              <h1 className="text-[clamp(30px,4.2vw,50px)] font-bold leading-[1.06] tracking-[-0.035em]">{p.title}</h1>
              {p.excerpt && <p className="text-[17px] leading-relaxed text-ink-2 sm:text-[19px]">{p.excerpt}</p>}
              <span className="text-[13.5px] text-muted">By {p.author}</span>
            </div>
          </div>
        </header>
        {p.cover && (
          <div className="wrap">
            <div className="mx-auto max-w-[1040px] overflow-hidden rounded-lg bg-chip">
              <img src={p.cover} alt={p.title} fetchPriority="high" className="aspect-[16/8] w-full object-cover" />
            </div>
          </div>
        )}
        <div className="wrap py-10 sm:py-14">
          <div className="mx-auto grid max-w-[1040px] gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div className="prose-af prose-blog min-w-0" dangerouslySetInnerHTML={{ __html: p.html }} />
            <aside className="flex flex-col gap-3 self-start rounded-lg border border-line-soft bg-[#F8F8F6] p-6 lg:sticky lg:top-[140px]">
              <span className="text-base font-semibold">Need the right tool for the job?</span>
              <span className="text-sm leading-relaxed text-muted">Tell us what you’re working on — we’ll suggest the right model and send a quote.</span>
              <a href={waLink(`Hello Al Faiz, I read “${p.title}” and need advice:`)} target="_blank" rel="noopener" className="nudge-host inline-flex min-h-11 items-center gap-2 self-start text-sm font-bold text-accent">
                Talk to an expert
                <Icon name="arrow" size={15} strokeWidth={2.2} className="nudge" />
              </a>
              <a href={site.phoneHref} className="text-sm font-semibold text-ink-2 hover:text-accent">
                Or call {site.phone}
              </a>
            </aside>
          </div>
        </div>
      </article>
      {more.length > 0 && (
        <section className="border-t border-line-soft bg-white py-14">
          <div className="wrap">
            <h2 className="mb-6 text-[clamp(22px,2.4vw,30px)] font-bold tracking-[-0.02em]">More from the blog</h2>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((x) => (
                <li key={x.slug}>
                  <PostCard p={x} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}

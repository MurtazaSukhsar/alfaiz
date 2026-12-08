'use client';

import { useEffect, useMemo, useState } from 'react';
import { Icon } from '@/components/Icons';
import { db } from '../sb';
import { useStore } from '../store';
import { Card, PageHeader, Spinner, cx } from '../ui';
import { AuthError } from '../sb';
import { fail } from '../nav';

type Stats = {
  visitors: number;
  sessions: number;
  views: number;
  new_visitors: number;
  series: { t: string; visitors: number; views: number }[];
  pages: { path: string; views: number; visitors: number }[];
  sources: { source: string; sessions: number }[];
  devices: { device: string; visitors: number }[];
  zones: { tz: string; visitors: number }[];
  first: string | null;
};

type Preset = 'today' | 'yesterday' | '7d' | '30d' | '90d' | 'month' | 'lastmonth' | 'custom';
const PRESETS: { key: Preset; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: '7d', label: 'Last 7 days' },
  { key: '30d', label: 'Last 30 days' },
  { key: '90d', label: 'Last 90 days' },
  { key: 'month', label: 'This month' },
  { key: 'lastmonth', label: 'Last month' },
  { key: 'custom', label: 'Custom' },
];

const sod = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const pad = (n: number) => String(n).padStart(2, '0');
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

function rangeOf(p: Preset, custom: { from: string; to: string }): { from: Date; to: Date } {
  const today = sod(new Date());
  switch (p) {
    case 'today':
      return { from: today, to: addDays(today, 1) };
    case 'yesterday':
      return { from: addDays(today, -1), to: today };
    case '7d':
      return { from: addDays(today, -6), to: addDays(today, 1) };
    case '30d':
      return { from: addDays(today, -29), to: addDays(today, 1) };
    case '90d':
      return { from: addDays(today, -89), to: addDays(today, 1) };
    case 'month':
      return { from: new Date(today.getFullYear(), today.getMonth(), 1), to: addDays(today, 1) };
    case 'lastmonth':
      return { from: new Date(today.getFullYear(), today.getMonth() - 1, 1), to: new Date(today.getFullYear(), today.getMonth(), 1) };
    default: {
      const a = parseYmd(custom.from), b = parseYmd(custom.to);
      const from = a <= b ? a : b, last = a <= b ? b : a;
      return { from, to: addDays(last, 1) };
    }
  }
}

const tzName = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Dubai';
  } catch {
    return 'Asia/Dubai';
  }
};

const fmt = (n: number) => n.toLocaleString('en-US');
const dayLabel = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

const SOURCE_NAMES: Record<string, string> = {
  direct: 'Direct (typed in or bookmarked)',
  google: 'Google',
  bing: 'Bing',
  instagram: 'Instagram',
  facebook: 'Facebook',
  whatsapp: 'WhatsApp',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
  x: 'X (Twitter)',
  chatgpt: 'ChatGPT',
  perplexity: 'Perplexity',
  yahoo: 'Yahoo',
  duckduckgo: 'DuckDuckGo',
};
const sourceName = (s: string) => SOURCE_NAMES[s] || s;
const DEVICE_NAMES: Record<string, string> = { mobile: 'Mobile', desktop: 'Desktop', tablet: 'Tablet', unknown: 'Unknown' };
const zoneName = (tz: string) => (tz === 'unknown' ? 'Unknown' : tz.split('/').pop()!.replace(/_/g, ' '));

async function fetchStats(from: Date, to: Date, bucket: 'hour' | 'day'): Promise<Stats> {
  return db<Stats>('rpc/site_stats', { method: 'POST', body: { p_from: from.toISOString(), p_to: to.toISOString(), p_bucket: bucket, p_tz: tzName() } });
}

export function Analytics() {
  const { products, collections, posts } = useStore();
  const [preset, setPreset] = useState<Preset>('7d');
  const today = ymd(new Date());
  const [custom, setCustom] = useState({ from: ymd(addDays(new Date(), -13)), to: today });
  const range = useMemo(() => rangeOf(preset, custom), [preset, custom]);
  const bucket: 'hour' | 'day' = range.to.getTime() - range.from.getTime() <= 2 * 86_400_000 ? 'hour' : 'day';

  const [data, setData] = useState<{ now: Stats; prev: Stats } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError('');
    const span = range.to.getTime() - range.from.getTime();
    Promise.all([fetchStats(range.from, range.to, bucket), fetchStats(new Date(range.from.getTime() - span), range.from, bucket)])
      .then(([now, prev]) => alive && setData({ now, prev }))
      .catch((e) => {
        if (!alive) return;
        if (e instanceof AuthError) return fail(e);
        const msg = String((e as Error)?.message || '');
        setError(/site_stats|function|schema cache/i.test(msg) ? 'Visitor statistics are not switched on in the database yet.' : msg || 'Could not load visitor statistics.');
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [range, bucket]);

  const labelOf = useMemo(() => {
    const prod = new Map(products.map((p) => [p.handle, p.name]));
    const col = new Map(collections.map((c) => [c.handle, c.title]));
    const post = new Map(posts.map((p) => [p.slug, p.title]));
    const fixed: Record<string, string> = {
      '/': 'Home page',
      '/cart/': 'Cart',
      '/quote/': 'Cart',
      '/search/': 'Search',
      '/blog/': 'Blog',
      '/pages/contact/': 'Contact',
      '/pages/about-us/': 'About us',
      '/pages/faq/': 'FAQ',
      '/pages/bulk-special-product-request/': 'Bulk & special requests',
      '/policies/privacy-policy/': 'Privacy policy',
      '/collections/all/': 'All products',
    };
    return (path: string) => {
      const p = path.endsWith('/') ? path : `${path}/`;
      if (fixed[p]) return fixed[p];
      const m = p.match(/^\/(products|collections|blog|industries)\/([^/]+)\/$/);
      if (m) {
        const h = decodeURIComponent(m[2]);
        if (m[1] === 'products') return prod.get(h) || h;
        if (m[1] === 'collections') return col.get(h) || h;
        if (m[1] === 'blog') return post.get(h) || h;
        return `Industry: ${h.replace(/-/g, ' ')}`;
      }
      return path;
    };
  }, [products, collections, posts]);

  const s = data?.now;
  const p = data?.prev;
  const kpis = s && p
    ? [
        { label: 'Visitors', help: 'Different people (browsers)', now: s.visitors, prev: p.visitors },
        { label: 'Visits', help: 'Sessions; a new one starts after 30 min away', now: s.sessions, prev: p.sessions },
        { label: 'Page views', help: 'Pages opened', now: s.views, prev: p.views },
        { label: 'New visitors', help: 'First time on the website', now: s.new_visitors, prev: p.new_visitors },
      ]
    : [];

  // chart buckets with the gaps filled in
  const series = useMemo(() => {
    if (!s) return [];
    const byKey = new Map(s.series.map((x) => [bucket === 'hour' ? x.t.slice(0, 13) : x.t.slice(0, 10), x]));
    const out: { key: string; label: string; visitors: number; views: number }[] = [];
    if (bucket === 'hour') {
      for (let d = new Date(range.from); d < range.to; d = new Date(d.getTime() + 3_600_000)) {
        const key = `${ymd(d)}T${pad(d.getHours())}`;
        const x = byKey.get(key);
        out.push({ key, label: `${dayLabel(d)}, ${pad(d.getHours())}:00`, visitors: x?.visitors || 0, views: x?.views || 0 });
      }
    } else {
      for (let d = new Date(range.from); d < range.to; d = addDays(d, 1)) {
        const key = ymd(d);
        const x = byKey.get(key);
        out.push({ key, label: dayLabel(d), visitors: x?.visitors || 0, views: x?.views || 0 });
      }
    }
    return out;
  }, [s, bucket, range]);
  const max = Math.max(1, ...series.map((x) => x.visitors));
  const every = Math.max(1, Math.ceil(series.length / 8));

  const rangeText =
    preset === 'today' || preset === 'yesterday'
      ? range.from.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
      : `${range.from.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} – ${addDays(range.to, -1).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`;

  return (
    <>
      <PageHeader title="Website visitors" desc="How many people visited the website, which pages they opened and where they came from. Visits from this admin's browser are not counted." />

      <div className="mb-4 flex flex-col gap-3 rounded-xl bg-white p-3 ring-1 ring-line-soft sm:flex-row sm:flex-wrap sm:items-center">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Time period">
          {PRESETS.map((x) => (
            <button
              key={x.key}
              type="button"
              aria-pressed={preset === x.key}
              onClick={() => setPreset(x.key)}
              className={cx('h-9 rounded-lg px-3 text-[13px] font-semibold transition', preset === x.key ? 'bg-ink text-white' : 'bg-chip text-ink-2 hover:text-ink')}
            >
              {x.label}
            </button>
          ))}
        </div>
        {preset === 'custom' && (
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <label className="flex items-center gap-1.5">
              From
              <input type="date" value={custom.from} max={today} onChange={(e) => e.target.value && setCustom((c) => ({ ...c, from: e.target.value }))} className="h-9 rounded-lg border border-line px-2" />
            </label>
            <label className="flex items-center gap-1.5">
              to
              <input type="date" value={custom.to} max={today} onChange={(e) => e.target.value && setCustom((c) => ({ ...c, to: e.target.value }))} className="h-9 rounded-lg border border-line px-2" />
            </label>
          </div>
        )}
        <span className="text-[13px] text-muted sm:ml-auto">{rangeText}</span>
      </div>

      {error ? (
        <Card>
          <p className="text-[14px] text-ink-2">{error}</p>
        </Card>
      ) : !data ? (
        <div className="grid place-items-center py-16">
          <Spinner />
        </div>
      ) : (
        <div className={cx('flex flex-col gap-4 transition-opacity', loading && 'opacity-60')}>
          {!s!.first && (
            <Card>
              <p className="text-[14px] text-ink-2">No visits recorded yet. Counting starts once the updated website is live, so earlier visits (from Shopify) are not included.</p>
            </Card>
          )}

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {kpis.map((k) => {
              const diff = k.prev ? Math.round(((k.now - k.prev) / k.prev) * 100) : null;
              return (
                <div key={k.label} className="flex flex-col gap-1 rounded-xl bg-white p-4 ring-1 ring-line-soft" title={k.help}>
                  <span className="text-[12.5px] font-medium text-muted">{k.label}</span>
                  <span className="text-[26px] font-bold leading-none tracking-[-0.02em]">{fmt(k.now)}</span>
                  <span className={cx('text-[12px] font-semibold', diff === null ? 'text-muted' : diff >= 0 ? 'text-[#1b7f3b]' : 'text-accent')}>
                    {diff === null ? 'No data for the period before' : `${diff >= 0 ? '▲' : '▼'} ${Math.abs(diff)}% vs. the period before`}
                  </span>
                </div>
              );
            })}
          </div>

          <Card title={bucket === 'hour' ? 'Visitors by hour' : 'Visitors by day'} desc="Hover a bar for visitors and page views.">
            <div className="flex h-[200px] items-end gap-[3px]" role="img" aria-label={`Visitors per ${bucket}`}>
              {series.map((x) => (
                <div key={x.key} className="group relative flex h-full min-w-0 flex-1 flex-col justify-end" title={`${x.label}: ${fmt(x.visitors)} visitors, ${fmt(x.views)} page views`}>
                  <div className="rounded-t-[3px] bg-accent/85 transition group-hover:bg-accent" style={{ height: `${Math.max(x.visitors ? 3 : 0, (x.visitors / max) * 100)}%` }} />
                </div>
              ))}
            </div>
            <div className="mt-2 flex gap-[3px] text-[11px] text-muted">
              {series.map((x, i) => (
                <span key={x.key} className="min-w-0 flex-1 overflow-visible whitespace-nowrap">
                  {i % every === 0 ? (bucket === 'hour' ? x.key.slice(11) + ':00' : x.label) : ''}
                </span>
              ))}
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <Card title="Top pages" desc="Most opened pages in this period.">
              {s!.pages.length ? (
                <ul className="flex flex-col divide-y divide-line-soft">
                  {s!.pages.map((pg) => (
                    <li key={pg.path} className="flex items-center gap-3 py-2">
                      <a href={pg.path} target="_blank" rel="noreferrer" className="flex min-w-0 flex-1 flex-col hover:underline">
                        <span className="truncate text-[13.5px] font-medium text-ink">{labelOf(pg.path)}</span>
                        <span className="truncate text-[11.5px] text-muted">{pg.path}</span>
                      </a>
                      <span className="shrink-0 text-right text-[13px]">
                        <b className="font-semibold">{fmt(pg.views)}</b>
                        <span className="block text-[11.5px] text-muted">{fmt(pg.visitors)} visitors</span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[13px] text-muted">No page views in this period.</p>
              )}
            </Card>

            <div className="flex flex-col gap-4">
              <Card title="Where visitors came from" desc="Share of visits.">
                <Bars rows={s!.sources.map((x) => ({ label: sourceName(x.source), value: x.sessions }))} empty="No visits in this period." />
              </Card>
              <Card title="Devices" desc="Share of visitors.">
                <Bars rows={s!.devices.map((x) => ({ label: DEVICE_NAMES[x.device] || x.device, value: x.visitors }))} empty="No visitors in this period." />
              </Card>
              <Card title="Locations" desc="From each visitor's time zone, so it shows the region, not the exact city.">
                <Bars rows={s!.zones.map((x) => ({ label: zoneName(x.tz), value: x.visitors }))} empty="No visitors in this period." />
              </Card>
            </div>
          </div>

          <p className="flex items-center gap-1.5 text-[12px] text-muted">
            <Icon name="shield" size={14} />
            Counted anonymously: no names, phone numbers or IP addresses are stored. Bots and this admin browser are left out.
          </p>
        </div>
      )}
    </>
  );
}

function Bars({ rows, empty }: { rows: { label: string; value: number }[]; empty: string }) {
  const total = rows.reduce((a, r) => a + r.value, 0);
  if (!total) return <p className="text-[13px] text-muted">{empty}</p>;
  return (
    <ul className="flex flex-col gap-2.5">
      {rows.map((r) => {
        const pct = Math.round((r.value / total) * 100);
        return (
          <li key={r.label} className="flex flex-col gap-1">
            <span className="flex items-baseline justify-between gap-2 text-[13px]">
              <span className="truncate font-medium text-ink">{r.label}</span>
              <span className="shrink-0 text-muted">
                {fmt(r.value)} · {pct}%
              </span>
            </span>
            <span className="h-1.5 overflow-hidden rounded-full bg-chip">
              <span className="block h-full rounded-full bg-accent" style={{ width: `${Math.max(2, pct)}%` }} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}

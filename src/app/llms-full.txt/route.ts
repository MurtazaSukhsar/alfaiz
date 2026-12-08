import { collections, products } from '@/lib/catalog';
import { site } from '@/data/site';

export const dynamic = 'force-static';

const clean = (s: string, n = 200) => {
  const t = (s || '').replace(/\s+/g, ' ').trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
};

/** /llms-full.txt — every product, grouped by category, with its link. */
export function GET() {
  const cats = collections.filter((c) => c.kind === 'category').sort((a, b) => b.count - a.count);
  const out: string[] = [
    `# ${site.name} — full product list`,
    '',
    `> ${products.length} products. Prices are on request: WhatsApp ${site.phone} or ${site.email}.`,
    '',
  ];
  const listed = new Set<string>();
  for (const c of cats) {
    const items = c.products.map((h) => products.find((p) => p.handle === h)).filter((p) => !!p);
    if (!items.length) continue;
    out.push(`## ${c.title}`, '');
    for (const p of items) {
      if (!p) continue;
      listed.add(p.handle);
      const note = clean(p.subtitle || p.summary);
      out.push(`- [${p.name}](${site.url}/products/${p.handle}/)${p.brand ? ` — ${p.brand}` : ''}${p.available ? '' : ' (sold out)'}${note ? `: ${note}` : ''}`);
    }
    out.push('');
  }
  const rest = products.filter((p) => !listed.has(p.handle));
  if (rest.length) {
    out.push('## Other products', '');
    for (const p of rest) out.push(`- [${p.name}](${site.url}/products/${p.handle}/)${p.brand ? ` — ${p.brand}` : ''}`);
    out.push('');
  }
  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

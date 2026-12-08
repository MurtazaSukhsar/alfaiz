import { collections, products } from '@/lib/catalog';
import { industries, site } from '@/data/site';

export const dynamic = 'force-static';

/** /llms.txt — a short, plain-text map of the site for AI assistants and answer engines. */
export function GET() {
  const u = (p: string) => `${site.url}${p}`;
  const cats = collections.filter((c) => c.kind === 'category').sort((a, b) => b.count - a.count);
  const brands = collections.filter((c) => c.kind === 'brand').sort((a, b) => b.count - a.count);
  const line = (title: string, path: string, note = '') => `- [${title}](${u(path)})${note ? `: ${note}` : ''}`;

  const text = [
    `# ${site.name}`,
    '',
    `> ${site.name} is a tools and industrial hardware supplier in ${site.city}, ${site.country}, serving businesses and workshops across the UAE and exporting to ${site.exportCountries.join(', ')}. Genuine power tools, hand tools, compressors, welding, safety and site equipment. Prices are given on request via WhatsApp, phone or email.`,
    '',
    '## Contact',
    `- Phone / WhatsApp: ${site.phone}`,
    `- Email: ${site.email}`,
    `- Address: ${site.street}, ${site.city}, ${site.country}`,
    '',
    '## Main pages',
    line('All products', '/collections/all/', `${products.length} products`),
    line('About us', '/pages/about-us/'),
    line('Contact', '/pages/contact/'),
    line('FAQ', '/pages/faq/'),
    line('Bulk and special product requests', '/pages/bulk-special-product-request/'),
    '',
    '## Dealer and supplier pages',
    line('DeWALT dealers in UAE', '/collections/dewalt/', 'DeWALT power tools supplied from Sharjah'),
    line('Makita dealers in UAE', '/collections/makita/', 'Makita power tools supplied from Sharjah'),
    line('Kiswel welding rod dealers in UAE', '/pages/kiswel-welding-rods-uae/', 'Kiswel 6013 and 7018 welding electrodes'),
    line('Golden Bridge welding rod suppliers in UAE', '/pages/golden-bridge-welding-rods-uae/', 'Golden Bridge E6013 welding electrodes'),
    line('Wire mesh suppliers in UAE', '/collections/mesh/', 'GI, PVC and stainless steel wire mesh'),
    '',
    '## Categories',
    ...cats.map((c) => line(c.title, `/collections/${c.handle}/`, `${c.count} products`)),
    '',
    '## Brands',
    ...brands.map((c) => line(c.title, `/collections/${c.handle}/`, `${c.count} products`)),
    '',
    '## Industries served',
    ...industries.map((i) => line(i.title, `/industries/${i.slug}/`)),
    '',
    '## Optional',
    line('Full product list for AI', '/llms-full.txt', 'every product with its link'),
    line('Sitemap', '/sitemap.xml'),
    '',
  ].join('\n');

  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

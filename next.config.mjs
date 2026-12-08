import { closeSync, openSync, readSync } from 'node:fs';
import { BARE_HOST, SITE_HOST, legacyRedirects, productAliases } from './src/data/redirects.mjs';

// When the catalogue was last downloaded (first bytes of data/catalog.json). The browser uses it to ask Supabase
// only for products added after this moment (src/lib/live-products.ts).
const catalogAt = (() => {
  try {
    const fd = openSync('data/catalog.json', 'r');
    const buf = Buffer.alloc(600);
    readSync(fd, buf, 0, 600, 0);
    closeSync(fd);
    return /"syncedAt":"([^"]+)"/.exec(buf.toString('utf8'))?.[1] || '';
  } catch {
    return '';
  }
})();

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: `npm run build` writes a plain HTML site to ./out that any host can serve
  // (Hostinger, Vercel, Netlify, cPanel). No Node server needed.
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  agentRules: false,
  env: { NEXT_PUBLIC_CATALOG_AT: catalogAt },
  // Production: strip console.log noise from the shipped JavaScript (errors and warnings are kept)
  compiler: { removeConsole: { exclude: ['error', 'warn'] } },
  productionBrowserSourceMaps: false,
  // Dev only: lets `npm run dev` be opened from your network address (phone / another PC on the same Wi-Fi)
  // without the "Blocked cross-origin request to /_next/hmr" warning. Has no effect on the built site.
  allowedDevOrigins: ['172.*.*.*', '192.168.*.*', '10.*.*.*', '*.local'],
  // 301s for old Shopify addresses, merged products and the bare domain (alfaizhardware.com -> www).
  // They take effect when the site runs as a Node.js app (`next start`, as on Hostinger now). A plain static
  // upload of out/ ignores them (Next.js prints a warning); public/.htaccess carries the same rules for that case.
  async redirects() {
    return [
      // bare domain -> www in one hop (files keep their name, pages keep the trailing slash)
      ...[
        { source: '/', destination: '/' },
        { source: '/:file((?:[^/]+/)*[^/]+\\.\\w+)', destination: '/:file' },
        { source: '/:path+', destination: '/:path+/' },
      ].map((r) => ({ ...r, has: [{ type: 'host', value: BARE_HOST }], destination: `https://${SITE_HOST}${r.destination}`, permanent: true })),
      ...Object.entries(productAliases).map(([from, to]) => ({ source: `/products/${from}`, destination: `/products/${to}/`, permanent: true })),
      ...legacyRedirects.map((r) => ({ ...r, permanent: true })),
    ];
  },
};

export default nextConfig;

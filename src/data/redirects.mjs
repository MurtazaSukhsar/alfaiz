// Permanent (301) redirects: old Shopify addresses that Google still knows, plus products that were merged.
// Used by next.config.mjs (when the site runs as a Node.js app) and mirrored in public/.htaccess (static hosting).
// The sitemap leaves out every product listed in `productAliases`.

export const SITE_HOST = 'www.alfaizhardware.com';
export const BARE_HOST = 'alfaizhardware.com';

/** Duplicate product address -> the product page that stays. */
export const productAliases = {
  'fevicol-marine-1kg-waterproof-wood-adhesive-supplier-uae-1': 'fevicol-marine-1kg-waterproof-wood-adhesive-supplier-uae',
};

/** Shopify-era addresses -> their page on the new site. (`[^./]+` keeps the rules off Next.js data files.) */
export const legacyRedirects = [
  // product opened from a collection: /collections/<any>/products/<handle>
  { source: '/collections/:c/products/:handle([^./]+)', destination: '/products/:handle/' },
  // Shopify's vendor/type listings and the bare /collections and /products indexes
  { source: '/collections/vendors', destination: '/collections/all/' },
  { source: '/collections/types', destination: '/collections/all/' },
  { source: '/collections', destination: '/collections/all/' },
  { source: '/products', destination: '/collections/all/' },
  // tag-filtered collections: /collections/<handle>/<tag>
  { source: '/collections/:c/:tag([^./]+)', destination: '/collections/:c/' },
  // blog, pages and policies that moved
  { source: '/blogs', destination: '/blog/' },
  { source: '/blogs/:path*', destination: '/blog/' },
  { source: '/pages/contact-us', destination: '/pages/contact/' },
  { source: '/pages/about', destination: '/pages/about-us/' },
  { source: '/pages/faqs', destination: '/pages/faq/' },
  { source: '/policies/contact-information', destination: '/pages/contact/' },
  // Shopify's split sitemaps (sitemap_products_1.xml, …)
  { source: '/:file(sitemap_[^/]+\\.xml)', destination: '/sitemap.xml' },
];

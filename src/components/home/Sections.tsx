import Link from 'next/link';
import { brandEdit } from '@/data/site';
import { collections, getProduct, productsIn, products, toCard } from '@/lib/catalog';
import { imgUrl } from '@/lib/format';
import { Icon } from '../Icons';
import { BlurText } from '../fx/BlurText';
import { BrandHero } from '../BrandHero';
import { BrandMarqueeLive, CategoriesLive, EditLive, FaqLive, IndustriesLive, TestimonialsLive, TrustStripLive, type CollectionLite, type EditProductLite } from '../HomeLive';
import { Hidable } from '../Hidable';
import { ProductCard } from '../ProductCard';

/*
 * The text of these sections is edited in the admin and read live from Supabase in the browser (see ../HomeLive.tsx).
 * This file is the server side: it prepares the catalogue details (names, photos) that text can point to.
 */

const titles = Object.fromEntries(collections.map((c) => [c.handle, c.title]));

/* ---------------------------------------------------------------- Hero */

export function Hero() {
  return <BrandHero titles={titles} />;
}

/* ---------------------------------------------------------------- Featured products */

export function Featured() {
  const picked = products.filter((p) => p.featured).sort((a, b) => (a.featuredRank ?? 0) - (b.featuredRank ?? 0));
  const list = (picked.length ? picked : products.filter((p) => p.images.length)).slice(0, 8);
  if (!list.length) return null;
  return (
    <section aria-labelledby="featured-title" className="pt-12 sm:pt-16">
      <div className="wrap">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 sm:mb-8">
          <div className="flex flex-col gap-2">
            <span className="eyebrow text-accent">Hand-picked</span>
            <BlurText as="h2" id="featured-title" className="text-[clamp(26px,3vw,38px)] font-semibold leading-[1.08] tracking-[-0.025em]" text="Featured products" />
          </div>
          <Link href="/collections/all/" className="nudge-host inline-flex h-10 items-center gap-1.5 text-sm font-semibold text-accent">
            Explore all products
            <Icon name="arrow" size={15} strokeWidth={2.2} className="nudge" />
          </Link>
        </div>
        <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden">
          {list.map((p) => (
            <Hidable key={p.handle} handle={p.handle}>
              <li className="w-[72%] shrink-0 snap-start sm:w-auto">
                <ProductCard p={toCard(p)} />
              </li>
            </Hidable>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- The Brand Edit */

export function Edit() {
  // photos + names for the products the Brand Edit points to (text around them is live)
  const lite: EditProductLite = {};
  for (const e of brandEdit) {
    for (const { handle } of e.products) {
      const p = getProduct(handle);
      if (p?.images.length) lite[handle] = { name: p.name, image: imgUrl(p.images[0].src, 600) };
    }
  }
  return <EditLive products={lite} titles={titles} />;
}

/* ---------------------------------------------------------------- All categories */

const ALL_TILE_PICKS = [
  'milwaukee-m18fdd2-502x-m18-fuel-18v-cordless-drill-driver-kit-13mm-135nm-2-speed-2-x-5-0ah-batteries-m12-18-fc-charger-hd-box',
  'airi-500-litre-7-5hp-3-phase-industrial-air-compressor-5-5kw-380v-2-stage-belt-drive-heavy-duty-piston-compressor-827-l-min-11-bar-made-in-italy-for-factory-workshop-industrial-use-uae-al-faiz-hardware',
  'makita-hr002g-xgt-40v-max-sds-plus-28mm-combination-hammer-3-2j-al-faiz-hardware-uae',
  'vaultex-jpy-patch-palm-leather-safety-gloves-uae-industrial-hand-protection-by-al-faiz-hardware',
  'edon-wsme-200-tig-welding-machine-for-aluminum-ac-dc-inverter-welder-al-faiz-electric-and-hardware-uae',
  'bosch-gws-26-230-b-professional-angle-grinder-230mm-2600w-with-vibration-control',
];

export function Categories() {
  // title + fallback photo (first product in the category) for every category the admin could pick
  const lite: CollectionLite = {};
  for (const c of collections) {
    const first = productsIn(c.handle).find((p) => p.images.length)?.images[0].src;
    lite[c.handle] = { title: c.title, image: c.image || (first ? imgUrl(first, 300) : '') };
  }
  const thumbs = ALL_TILE_PICKS.flatMap((h) => {
    const p = getProduct(h);
    return p?.images[0] ? [{ src: imgUrl(p.images[0].src, 200), name: p.name }] : [];
  });
  return <CategoriesLive lite={lite} thumbs={thumbs} />;
}

/* ---------------------------------------------------------------- Live text sections */

export const Industries = IndustriesLive;
export const BrandMarquee = BrandMarqueeLive;
export const Testimonials = TestimonialsLive;
export const TrustStrip = TrustStripLive;
export const Faq = FaqLive;

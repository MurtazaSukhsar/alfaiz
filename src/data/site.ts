// Business details and home-page content.
// Everything here can be edited in the admin panel (/admin/). Edits are saved in Supabase and:
//   1. downloaded to data/content.json before every dev/build → the static text in the HTML (what Google reads), and
//   2. fetched again in the visitor's browser (src/lib/live-content.tsx) → so a change shows without any rebuild.
// Safe to import anywhere (client components included).

import raw from '../../data/content.json';
import { defaultSettings, makeDefaults, type HeroSlide, type SiteContent } from './content';

export type { FaqGroup, FaqItem } from './content';

export type EditedContent = Partial<Record<keyof SiteContent, unknown>>;

const list = <T,>(v: unknown, d: T[]): T[] => (Array.isArray(v) && v.length ? (v as T[]) : d);
const obj = <T extends object>(v: unknown, d: T): T => (v && typeof v === 'object' && !Array.isArray(v) ? { ...d, ...(v as Partial<T>) } : d);
/** only http(s) links from the admin reach href/src attributes */
const safeUrl = (u: string, d: string) => (/^https:\/\//i.test(u || '') ? u : d);

/** Turns the rows saved in Supabase (site_content) into everything the pages show, with defaults for anything never edited. */
export function buildContent(edited: EditedContent) {
  const settings = obj(edited.settings, defaultSettings);

  const site = {
    ...settings,
    url: safeUrl(settings.url, defaultSettings.url),
    mapsUrl: safeUrl(settings.mapsUrl, defaultSettings.mapsUrl),
    mapEmbed: safeUrl(settings.mapEmbed, defaultSettings.mapEmbed),
    instagram: safeUrl(settings.instagram, defaultSettings.instagram),
    whatsapp: (settings.whatsapp || defaultSettings.whatsapp).replace(/\D/g, ''),
    phoneHref: `tel:+${(settings.phone || defaultSettings.phone).replace(/\D/g, '')}`,
    announcements: list<string>(settings.announcements, defaultSettings.announcements),
    exportCountries: list<string>(settings.exportCountries, defaultSettings.exportCountries),
    since: Number(settings.since) || defaultSettings.since,
    credit: { name: 'Farwings', url: 'https://www.farwingstech.com' },
  };

  const popularSearches = list<string>(settings.popularSearches, defaultSettings.popularSearches);

  /** Scrolling "Our brands" logos. Each links to /collections/<handle>/. Default logos live in public/brands. */
  const brandStrip = list(edited.brands, makeDefaults(site).brands);
  const defaults = makeDefaults(site, brandStrip.map((b) => b.name));

  const editedSlides = (edited.hero as { slides?: unknown } | undefined)?.slides;
  /** Home hero: full-width slides (background photo with products + quote text), one per category. */
  const editedSeconds = Number((edited.hero as { seconds?: unknown } | undefined)?.seconds);
  const hero = {
    seconds: Number.isFinite(editedSeconds) && editedSeconds >= 2 ? Math.min(editedSeconds, 30) : 6.5,
    slides: list<HeroSlide>(editedSlides, defaults.hero.slides)
      .filter((s) => s && s.image && s.title1)
      .map((s) => ({ ...s, image: s.image.startsWith('/') ? s.image : safeUrl(s.image, '') }))
      .filter((s) => s.image),
  };

  const homeCategories = list(edited.categories, defaults.categories);
  return {
    site,
    popularSearches,
    brandStrip,
    hero,
    homeCategories,
    /** The main ranges (first nine category tiles), used by the chat assistant. */
    ranges: homeCategories.slice(0, 9),
    /** "The Brand Edit" magazine section on the home page: three key tools per brand. */
    brandEdit: list(edited.brandEdit, defaults.brandEdit),
    /** "Why Al Faiz" strip under the hero. Icons come from src/components/Icons.tsx. */
    features: list(edited.trust, defaults.trust),
    /** Industries we serve. Each one has its own page (/industries/<slug>/). */
    industries: list(edited.industries, defaults.industries).filter((i) => i.slug),
    /** Customer reviews (home page testimonials). */
    reviews: list(edited.reviews, defaults.reviews),
    /** Home page FAQ (also used by the chat assistant). */
    faqs: list(edited.faqs, defaults.faqs),
    /** Full FAQ page (/pages/faq/), grouped by topic. */
    faqGroups: list(edited.faqGroups, defaults.faqGroups),
    /** "Product ranges" links in the footer. */
    footerRanges: list(edited.footer, defaults.footer),
  };
}

export type Content = ReturnType<typeof buildContent>;

/** What was downloaded at build time (static text in the HTML). The browser replaces it with the live version. */
export const built: Content = buildContent(raw as EditedContent);

export const { site, popularSearches, brandStrip, hero, homeCategories, ranges, brandEdit, features, industries, reviews, faqs, faqGroups, footerRanges } = built;

let whatsapp = site.whatsapp;
/** Called by the live-content provider when the WhatsApp number was changed in the admin. */
export const setWhatsapp = (n: string) => {
  whatsapp = n || site.whatsapp;
};

export function waLink(text = 'Hello Al Faiz, I would like a quote.') {
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`;
}

/** Brand logo: the one uploaded in the admin, else public/brands/<handle>.png */
export function brandLogo(handle: string, strip: { handle: string; logo?: string }[] = brandStrip): string {
  return strip.find((b) => b.handle === handle)?.logo || `/brands/${handle}.png`;
}

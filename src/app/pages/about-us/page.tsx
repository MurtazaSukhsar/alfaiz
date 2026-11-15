import type { Metadata } from 'next';
import { AboutLive } from '@/components/PagesLive';
import { site } from '@/data/site';
import { collections } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'About Us',
  description: `Since ${site.since}, Al Faiz Electric & Hardware has supplied tools, hardware and materials to construction, marine, oil & gas, fabrication and automotive companies across the UAE and GCC.`,
  alternates: { canonical: '/pages/about-us/' },
};

export default function AboutPage() {
  return <AboutLive brandCollections={collections.filter((c) => c.kind === 'brand').length} />;
}

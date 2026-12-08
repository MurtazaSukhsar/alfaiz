import type { Metadata } from 'next';
import { LandingPage } from '@/components/LandingPage';
import { goldenBridgeLanding as l } from '@/data/landings';

export const metadata: Metadata = {
  title: l.title,
  description: l.description,
  alternates: { canonical: l.path },
  openGraph: { title: l.title, description: l.description, url: l.path },
};

export default function Page() {
  return <LandingPage l={l} />;
}

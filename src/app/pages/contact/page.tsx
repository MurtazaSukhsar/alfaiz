import type { Metadata } from 'next';
import { ContactLive } from '@/components/PagesLive';
import { site } from '@/data/site';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: `Visit Al Faiz Electric & Hardware on BMW Road, Industrial Area 1, Sharjah, or call / WhatsApp ${site.phone} for a quote.`,
  alternates: { canonical: '/pages/contact/' },
};

export default function ContactPage() {
  return <ContactLive />;
}

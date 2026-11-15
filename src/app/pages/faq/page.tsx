import type { Metadata } from 'next';
import { FaqPageLive } from '@/components/PagesLive';
import { JsonLd } from '@/components/Section';
import { faqGroups, site } from '@/data/site';

export const metadata: Metadata = {
  title: 'FAQ — Ordering, Delivery & Payment',
  description: `Answers about ordering through the cart, delivery across the UAE, payment methods, warranty and our showroom in ${site.city}.`,
  alternates: { canonical: '/pages/faq/' },
};

export default function FaqPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqGroups.flatMap((g) =>
            g.items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
          ),
        }}
      />

      <FaqPageLive />
    </>
  );
}

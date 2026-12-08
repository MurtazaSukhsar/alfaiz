// Search landing pages for the brand + "dealers / suppliers in UAE" keywords. The product grid on each page is
// filled automatically from the catalogue (handles containing the `match` strings); only the wording is edited here.
import type { Landing } from '@/components/LandingPage';

export type LandingMeta = Landing & { title: string; description: string };

export const kiswelLanding: LandingMeta = {
  title: 'Kiswel Welding Rod Dealers in UAE – 6013 & 7018',
  description: 'Kiswel E6013 and E7018 welding rods in 2.6, 3.2 and 4.0 mm from a Sharjah supplier. Bulk quotes for contractors, fabricators and traders across the UAE.',
  path: '/pages/kiswel-welding-rods-uae/',
  h1: 'Kiswel Welding Rod Dealers in UAE',
  intro:
    'We supply Kiswel (Korea) E6013 and E7018 welding electrodes in 2.6 mm, 3.2 mm and 4.0 mm from our shop in Sharjah. Buy by the packet or request a bulk quote for your workshop, site or fabrication yard.',
  match: ['kiswel'],
  sections: [
    {
      heading: 'Kiswel 6013 vs Kiswel 7018: which rod to choose',
      paragraphs: [
        'Kiswel 6013 (E6013) is a general-purpose rod for mild steel. It strikes easily, runs smoothly and leaves a clean bead, so it suits light fabrication, repair work, gates, frames and sheet metal.',
        'Kiswel 7018 (E7018) is a low-hydrogen rod for structural and high-strength work, such as steel structures, pressure parts and thicker plate. Keep it dry and store it properly, because low-hydrogen rods pick up moisture.',
        'Thickness guide: 2.6 mm for thin sections and tack welds, 3.2 mm for general work, and 4.0 mm for thicker plate and heavy joints.',
      ],
    },
    {
      heading: 'Kiswel welding rods in Sharjah and across the UAE',
      paragraphs: ['We are based in the Industrial Area in Sharjah and supply workshops, contractors and traders across the UAE. Tell us the type, size and quantity you need and we will send pricing and availability.'],
    },
  ],
  faqs: [
    { q: 'Which Kiswel welding rods do you supply?', a: 'Kiswel E6013 and E7018 electrodes in 2.6 mm, 3.2 mm and 4.0 mm.' },
    { q: 'Where is Kiswel made?', a: 'Kiswel is a Korean welding consumables brand. The rods we list are the Korea-made Kiswel range.' },
    { q: 'What is the difference between 6013 and 7018?', a: '6013 is an easy-to-use rod for general mild steel work. 7018 is a low-hydrogen rod for structural and higher-strength welds.' },
    { q: 'Do you give bulk prices on Kiswel rods?', a: 'Yes. Add the sizes to your quote list or call us with quantities and we will quote.' },
  ],
  related: [
    ['/pages/golden-bridge-welding-rods-uae/', 'Golden Bridge welding rods'],
    ['/collections/welding/', 'All welding machines and electrodes'],
    ['/collections/abrasives/', 'Cutting and grinding discs'],
  ],
};

export const goldenBridgeLanding: LandingMeta = {
  title: 'Golden Bridge Welding Rod in UAE – E6013',
  description: 'Golden Bridge E6013 welding rods in 2.6, 3.2 and 4.0 mm from a Sharjah supplier. Bulk quotes for contractors and fabricators across the UAE.',
  path: '/pages/golden-bridge-welding-rods-uae/',
  h1: 'Golden Bridge Welding Rod Suppliers in UAE',
  intro:
    'We supply Golden Bridge E6013 welding rods in 2.6 mm, 3.2 mm and 4.0 mm from Sharjah. Ask us about other Golden Bridge types and sizes, such as E7018, and we will confirm availability and pricing.',
  match: ['golden-bridge'],
  sections: [
    {
      heading: 'Golden Bridge 6013 welding rod',
      paragraphs: [
        'Golden Bridge 6013 (E6013) is a general-purpose electrode for mild steel. It is easy to strike and gives a smooth bead, which suits light fabrication, repair work, gates, frames and sheet metal.',
        'Choose 2.6 mm for thin sections, 3.2 mm for general work and 4.0 mm for thicker plate.',
      ],
    },
    {
      heading: 'Need Golden Bridge 7018 or other sizes?',
      paragraphs: ['Send us a quote request with the type, size and quantity. If you want a low-hydrogen rod for structural work now, our Kiswel 7018 range is listed in 2.6, 3.2 and 4.0 mm.'],
    },
  ],
  faqs: [
    { q: 'Which Golden Bridge welding rods do you supply?', a: 'Golden Bridge E6013 in 2.6 mm, 3.2 mm and 4.0 mm. Ask us for other types such as E7018.' },
    { q: 'Do you deliver Golden Bridge welding rods in the UAE?', a: 'Yes. We are in Sharjah and supply workshops, contractors and traders across the UAE. Send a quote request with the quantity.' },
    { q: 'Which is better, 6013 or 7018?', a: '6013 is easier to use for general mild steel work. 7018 is a low-hydrogen rod for structural and higher-strength welds.' },
  ],
  related: [
    ['/pages/kiswel-welding-rods-uae/', 'Kiswel welding rods (6013 and 7018)'],
    ['/collections/welding/', 'All welding machines and electrodes'],
  ],
};

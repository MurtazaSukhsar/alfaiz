// Products that are the same machine in different sizes. Each size keeps its own page (own photo, specs, address);
// the pages of a group show a size picker, and category / brand lists show one card per group.
// To group more products, add a block here: `id`, `title`, and the handles in the order they should appear, with the button label.

export type SizeGroup = {
  id: string;
  title: string;
  /** shown under the group's card in lists, e.g. "7 sizes · 100L to 500L" */
  range: string;
  items: { handle: string; label: string }[];
};

export const sizeGroups: SizeGroup[] = [
  {
    id: 'tuf-air-compressor',
    title: 'TUF Tool Air Compressor',
    range: '7 sizes · 100L to 500L',
    items: [
      { handle: 'tuf-100l-air-compressor-2hp-single-phase', label: '100L · 2HP · Single phase' },
      { handle: 'tuf-150l-air-compressor-2hp-single-phase', label: '150L · 2HP · Single phase' },
      { handle: 'tuf-200l-air-compressor-3hp-single-phase', label: '200L · 3HP · Single phase' },
      { handle: 'tuf-300l-air-compressor-3hp-single-phase', label: '300L · 3HP · Single phase' },
      { handle: 'tuf-300l-air-compressor-4hp-three-phase', label: '300L · 4HP · Three phase' },
      { handle: 'tuf-500l-air-compressor-5-5hp-three-phase', label: '500L · 5.5HP · Three phase' },
      { handle: 'tuf-500l-air-compressor-7-5hp-three-phase', label: '500L · 7.5HP · Three phase' },
    ],
  },
  {
    id: 'tuf-twin-pump',
    title: 'TUF Tool Twin Pump Air Compressor',
    range: '3 sizes · 500L to 1000L',
    items: [
      { handle: 'tuf-500l-twin-pump-air-compressor-2-7-5hp-three-phase', label: '500L · 2×7.5HP' },
      { handle: 'tuf-1000l-twin-pump-air-compressor-2-7-5hp-three-phase', label: '1000L · 2×7.5HP' },
      { handle: 'tuf-1000l-twin-pump-air-compressor-2-10hp-three-phase', label: '1000L · 2×10HP' },
    ],
  },
  {
    id: 'ferrara-ec-ecw',
    title: 'Ferrara Belt-Driven Air Compressor',
    range: '6 sizes · 100L to 270L',
    items: [
      { handle: 'ferrara-ecw-100-2m-air-compressor-100l-2hp-single-phase', label: '100L · 2HP · Single phase' },
      { handle: 'ferrara-ecw-150-2m-air-compressor-150l-2hp-single-phase', label: '150L · 2HP · Single phase' },
      { handle: 'ferrara-ecw-200-3m-air-compressor-200l-3hp-single-phase', label: '200L · 3HP · Single phase' },
      { handle: 'ferrara-ec-200-3t-air-compressor-200l-3hp-three-phase', label: '200L · 3HP · Three phase' },
      { handle: 'ferrara-ec-270-3m-air-compressor-270l-3hp-single-phase', label: '270L · 3HP · Single phase' },
      { handle: 'ferrara-pr-270-4t-air-compressor-270l-4hp-three-phase', label: '270L · 4HP · Three phase' },
    ],
  },
  {
    id: 'ferrara-pr-500',
    title: 'Ferrara PR 500 Air Compressor',
    range: '3 sizes · 5.5HP to 10HP',
    items: [
      { handle: 'ferrara-pr-500-5-5t-air-compressor-500l-5-5hp-three-phase', label: '500L · 5.5HP' },
      { handle: 'ferrara-pr-500-7-5t-air-compressor-500l-7-5hp-three-phase', label: '500L · 7.5HP' },
      { handle: 'ferrara-pr-500-10t-air-compressor-500l-10hp-three-phase', label: '500L · 10HP' },
    ],
  },
  {
    id: 'ferrara-ttd',
    title: 'Ferrara Twin Pump Air Compressor',
    range: '4 sizes · 500L to 900L',
    items: [
      { handle: 'ferrara-pr-500-5-5-ttd-twin-pump-air-compressor-500l-2-5-5hp', label: '500L · 2×5.5HP' },
      { handle: 'ferrara-pr-500-7-5-ttd-twin-pump-air-compressor-500l-2-7-5hp', label: '500L · 2×7.5HP' },
      { handle: 'ferrara-pr-900-7-5-ttd-twin-pump-air-compressor-900l-2-7-5hp', label: '900L · 2×7.5HP' },
      { handle: 'ferrara-pr-900-10-ttd-twin-pump-air-compressor-900l-2-10hp', label: '900L · 2×10HP' },
    ],
  },
  {
    id: 'ferrara-ps',
    title: 'Ferrara Oil-Free Silent Air Compressor',
    range: '3 models · 4L to 6L',
    items: [
      { handle: 'ferrara-ps-14-oil-free-silent-air-compressor-1hp-4l', label: 'PS 14 · 1HP · 4L' },
      { handle: 'ferrara-ps-16-oil-free-silent-air-compressor-1hp-6l', label: 'PS 16 · 1HP · 6L' },
      { handle: 'ferrara-ps-24-oil-free-silent-air-compressor-2hp-4l', label: 'PS 24 · 2HP · 4L' },
    ],
  },
  {
    id: 'ferrara-rotary-screw',
    title: 'Ferrara Rotary Screw Air Compressor with Dryer',
    range: '3 sizes · 10HP to 20HP',
    items: [
      { handle: 'ferrara-mxp-1000-500e-rotary-screw-air-compressor-10hp-with-dryer', label: '10HP · MXP 1000' },
      { handle: 'ferrara-mxp-1500-500e-rotary-screw-air-compressor-15hp-with-dryer', label: '15HP · MXP 1500' },
      { handle: 'ferrara-mxh-2000-500e-rotary-screw-air-compressor-20hp-with-dryer', label: '20HP · MXH 2000' },
    ],
  },
  {
    id: 'electric-chain-hoist',
    title: 'Electric Chain Hoist with Electric Trolley',
    range: '3 sizes · 1 to 5 ton',
    items: [
      { handle: 'electric-chain-hoist-with-electric-trolley-1-ton', label: '1 ton' },
      { handle: 'electric-chain-hoist-with-electric-trolley-2-ton', label: '2 ton' },
      { handle: 'electric-chain-hoist-with-electric-trolley-5-ton', label: '5 ton' },
    ],
  },
  {
    id: 'vlx-pressure-washer',
    title: 'VLX High Pressure Washer',
    range: '5 models · 110 to 248 bar',
    items: [
      { handle: 'vlx-high-pressure-washer-1-8kw-110bar-model-ve590', label: '1.8kW · 110 bar · VE590' },
      { handle: 'vlx-high-pressure-washer-2-2kw-140bar-model-ve160', label: '2.2kW · 140 bar · VE160' },
      { handle: 'vlx-high-pressure-washer-3-7kw-180bar-model-ve200', label: '3.7kW · 180 bar · VE200' },
      { handle: 'vlx-high-pressure-washer-7-5kw-248bar-model-ve260', label: '7.5kW · 248 bar · VE260' },
      { handle: 'vlx-high-pressure-washer-diesel-10hp-248bar-model-vd260', label: 'Diesel · 10HP · 248 bar · VD260' },
    ],
  },
];

const byHandle = new Map<string, SizeGroup>();
for (const g of sizeGroups) for (const i of g.items) byHandle.set(i.handle, g);

export const groupOf = (handle: string): SizeGroup | undefined => byHandle.get(handle);

/** One product sold in several sizes (one page). The visitor picks the size on the page and it goes into the cart and WhatsApp message. */
const productSizes: Record<string, string[]> = {
  'galvanised-thread-bar-6mm-to-24mm': ['6 mm', '8 mm', '10 mm', '12 mm', '14 mm', '16 mm', '18 mm', '20 mm', '22 mm', '24 mm'],
};

export const sizesFor = (handle: string): string[] => productSizes[handle] ?? [];

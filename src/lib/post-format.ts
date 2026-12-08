// Small helpers shared by the server pages and the live (browser) blog components. No data imports here,
// so using them in the browser doesn't pull the build-time posts into the page's JavaScript.

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  cover: string;
  html: string;
  author: string;
  tags: string[];
  date: string;
  updatedAt: string;
};

export const readingMinutes = (html: string) => Math.max(1, Math.round(html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length / 200));
export const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Dubai' });

// Anonymous visit counter for the admin "Visitors" page.
// Each page view sends one tiny request to Supabase (rpc/track_view). No cookies, no names, no IP addresses:
// just the page, a random browser id kept in this browser, the visit (session), where the visit came from,
// the kind of device and the browser's time zone. Bots and the shop's own admin browser are not counted.

const URL_ = 'https://gwtpayzrhcgvdppmcixy.supabase.co';
const KEY = 'sb_publishable_QDovLeWFBGCgD79cMhtQtw_H4EvkQx4'; // public key; the function only accepts page views

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|gtmetrix|pingdom|prerender|preview/i;
const SESSION_GAP = 30 * 60_000; // a new visit starts after 30 minutes without activity

type Sess = { id: string; t: number; src: string; ref: string };

function uuid(): string {
  const c: Crypto | undefined = typeof crypto !== 'undefined' ? crypto : undefined;
  if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  const b = new Uint8Array(16);
  if (c) c.getRandomValues(b);
  else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** Where a visit came from: utm_source if the link had one, else a friendly name for the referring site. */
export function sourceOf(host: string, utm: string | null): string {
  if (utm) return utm.trim().toLowerCase().slice(0, 40) || 'direct';
  if (!host) return 'direct';
  const h = host.toLowerCase().replace(/^www\./, '');
  const known: [RegExp, string][] = [
    [/(^|\.)google\.|com\.google/, 'google'],
    [/(^|\.)bing\.com$/, 'bing'],
    [/instagram\.com$|com\.instagram/, 'instagram'],
    [/(^|\.)(facebook\.com|fb\.com|fb\.me)$|com\.facebook/, 'facebook'],
    [/(^|\.)(whatsapp\.com|wa\.me)$|com\.whatsapp/, 'whatsapp'],
    [/linkedin\.com$|lnkd\.in$/, 'linkedin'],
    [/youtube\.com$|youtu\.be$/, 'youtube'],
    [/^(t\.co|twitter\.com|x\.com)$/, 'x'],
    [/chatgpt\.com$|openai\.com$/, 'chatgpt'],
    [/perplexity\.ai$/, 'perplexity'],
    [/yahoo\./, 'yahoo'],
    [/duckduckgo\./, 'duckduckgo'],
  ];
  for (const [re, name] of known) if (re.test(h)) return name;
  return h.slice(0, 40);
}

function device(): 'mobile' | 'tablet' | 'desktop' {
  const ua = navigator.userAgent;
  if (/iPad|Tablet|Android(?!.*Mobile)/i.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(ua))) return 'tablet';
  if (/Mobi|iPhone|iPod|Android/i.test(ua)) return 'mobile';
  return 'desktop';
}

let lastPath = '';
let lastAt = 0;

export function trackView(path: string) {
  try {
    if (typeof window === 'undefined' || !path || path.startsWith('/admin')) return;
    if (navigator.webdriver || BOT.test(navigator.userAgent)) return;
    if (localStorage.getItem('fz-admin-session') || localStorage.getItem('fz-notrack') === '1') return; // the shop's own browser
    const now = Date.now();
    if (path === lastPath && now - lastAt < 3000) return; // same page counted once
    lastPath = path;
    lastAt = now;

    let visitor = localStorage.getItem('fz-vid');
    const isNew = !visitor;
    if (!visitor) {
      visitor = uuid();
      localStorage.setItem('fz-vid', visitor);
    }

    let sess: Sess | null = null;
    try {
      sess = JSON.parse(localStorage.getItem('fz-sess') || 'null');
    } catch {
      sess = null;
    }
    if (!sess || !sess.id || now - sess.t > SESSION_GAP) {
      let ref = '';
      try {
        const r = document.referrer ? new URL(document.referrer) : null;
        if (r && r.host !== location.host) ref = (r.host || r.protocol.replace(':', '')).slice(0, 120);
      } catch {
        ref = '';
      }
      const utm = new URLSearchParams(location.search).get('utm_source');
      sess = { id: uuid(), t: now, ref, src: sourceOf(ref, utm) };
    } else {
      sess.t = now;
    }
    localStorage.setItem('fz-sess', JSON.stringify(sess));

    let tz = '';
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch {
      tz = '';
    }

    fetch(`${URL_}/rest/v1/rpc/track_view`, {
      method: 'POST',
      keepalive: true,
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        p_path: path.slice(0, 300),
        p_visitor: visitor,
        p_session: sess.id,
        p_referrer: sess.ref || null,
        p_source: sess.src,
        p_device: device(),
        p_tz: tz || null,
        p_new: isNew,
      }),
    }).catch(() => {});
  } catch {
    /* counting must never break the page */
  }
}

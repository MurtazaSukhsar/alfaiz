// One small cache for everything read live from Supabase, so visitors don't cost egress on every page.
//  - Saved in the browser (localStorage), shared by all tabs and kept between visits.
//  - Fresh for 15 minutes: during that time NO request is made, however many pages the visitor opens.
//  - After that, one tiny request refreshes it (and the old copy is shown meanwhile — never a blank wait).
//  - If Supabase can't be reached, the old copy is used.
// So a change made in the admin reaches visitors within ~15 minutes, at a cost of one small request per visitor per 15 minutes.

const URL_ = 'https://gwtpayzrhcgvdppmcixy.supabase.co';
const KEY = 'sb_publishable_QDovLeWFBGCgD79cMhtQtw_H4EvkQx4'; // public, read-only
export const TTL = 2 * 60_000;

type Entry<T> = { at: number; v: T };

export function readCache<T>(key: string): Entry<T> | null {
  try {
    const raw = localStorage.getItem(`fz-live:${key}`);
    return raw ? (JSON.parse(raw) as Entry<T>) : null;
  } catch {
    return null;
  }
}

const inflight = new Map<string, Promise<unknown>>();

/** Value for `key`: from the cache while fresh, otherwise fetched from Supabase REST (`path`) and cached. */
export function live<T>(key: string, path: string, map: (rows: unknown) => T, method: 'GET' | 'POST' = 'GET'): Promise<T> {
  const hit = readCache<T>(key);
  if (hit && Date.now() - hit.at < TTL) return Promise.resolve(hit.v);
  const running = inflight.get(key);
  if (running) return running as Promise<T>;
  const p = fetch(`${URL_}/rest/v1/${path}`, {
    method,
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, ...(method === 'POST' ? { 'Content-Type': 'application/json' } : {}) },
    ...(method === 'POST' ? { body: '{}' } : {}),
    signal: AbortSignal.timeout(8000),
  })
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    })
    .then((rows) => {
      const v = map(rows);
      try {
        localStorage.setItem(`fz-live:${key}`, JSON.stringify({ at: Date.now(), v }));
      } catch {}
      return v;
    })
    .catch((e) => {
      if (hit) return hit.v; // offline / Supabase down: the last copy
      throw e;
    })
    .finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}

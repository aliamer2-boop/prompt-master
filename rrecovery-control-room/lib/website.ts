import "server-only";

export type SiteStatus = { up: boolean; ms: number | null; code: number | null };

let cache: { at: number; value: SiteStatus } | null = null;

async function ping(url: string): Promise<SiteStatus> {
  const start = Date.now();
  try {
    const res = await fetch(url, { redirect: "follow", cache: "no-store", signal: AbortSignal.timeout(5000) });
    return { up: res.ok, ms: Date.now() - start, code: res.status };
  } catch {
    return { up: false, ms: null, code: null };
  }
}

/**
 * Checks rrecovery.ie is answering. Tries twice before calling it down, so one
 * network blip doesn't raise a false alarm. Good results are reused for 5 minutes,
 * bad ones for 1 minute.
 */
export async function checkWebsite(url = "https://rrecovery.ie"): Promise<SiteStatus> {
  if (cache && Date.now() - cache.at < (cache.value.up ? 5 : 1) * 60 * 1000) return cache.value;
  let value = await ping(url);
  if (!value.up) value = await ping(url);
  cache = { at: Date.now(), value };
  return value;
}

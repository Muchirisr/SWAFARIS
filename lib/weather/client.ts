// lib/weather/client.ts
// Fetch + cache for MET. Server use only. The network and the clock are injected
// so the tests never touch the internet.
import { ATTRIBUTION, buildUrl, parseCompact, userAgent, type ParsedForecast } from "./met";
import { WEATHER_ANCHORS, WEATHER_LODGE_OVERRIDES } from "./anchors";
import type { WeatherAnchor, WeatherResult } from "./types";

type FetchLike = (url: string, init: { headers: Record<string, string>; signal?: AbortSignal }) => Promise<{
  status: number;
  headers: { get(name: string): string | null };
  json(): Promise<unknown>;
}>;

type Entry = {
  forecast: ParsedForecast;
  retrievedAt: number;
  expiresAt: number;
  lastModified: string | null;
};

const DEFAULT_TTL_MS = 15 * 60 * 1000;   // used when MET sends no usable Expires
const BACKOFF_MS = 10 * 60 * 1000;       // after 429 / 403
/** A copy older than this is not served when MET cannot be reached. Design choice, not a MET rule. */
export const MAX_STALE_MS = 6 * 3600 * 1000;
const TIMEOUT_MS = 8000;

export class WeatherClient {
  private cache = new Map<string, Entry>();
  private blockedUntil = 0;
  constructor(
    private readonly opts: { fetchImpl?: FetchLike; now?: () => number; contact?: string; warn?: (m: string) => void } = {},
  ) {}

  private now() { return (this.opts.now ?? Date.now)(); }
  private warn(m: string) { (this.opts.warn ?? console.warn)(m); }

  async forZone(zoneId: number): Promise<WeatherResult> {
    if (!(zoneId in WEATHER_ANCHORS)) return { status: "unavailable", reason: "no-anchor" };
    const anchor = WEATHER_ANCHORS[zoneId];
    if (!anchor) return { status: "unavailable", reason: "anchor-needs-verification" };
    return this.forAnchor(anchor);
  }

  /** A lodge may have its own weather point; otherwise its JSE zone's point is used. */
  async forLodge(lodgeId: string, zoneId: number): Promise<WeatherResult> {
    const own = WEATHER_LODGE_OVERRIDES[lodgeId];
    return own ? this.forAnchor(own) : this.forZone(zoneId);
  }

  private async forAnchor(anchor: WeatherAnchor): Promise<WeatherResult> {

    const url = buildUrl(anchor.latitude, anchor.longitude);
    const meta = { zoneId: anchor.zoneId, zoneName: anchor.zoneName, place: anchor.place, status: anchor.status };
    const now = this.now();
    const cached = this.cache.get(url);

    const ok = (e: Entry, stale: boolean): WeatherResult => ({
      status: "ok",
      source: "MET Norway",
      anchor: meta,
      forecastUpdatedAt: e.forecast.updatedAt,
      retrievedAt: new Date(e.retrievedAt).toISOString(),
      cacheAgeSeconds: Math.max(0, Math.round((this.now() - e.retrievedAt) / 1000)),
      stale,
      current: e.forecast.current,
      daily: e.forecast.daily,
      attribution: ATTRIBUTION,
      label: "forecast",
    });
    const fallback = (reason: Extract<WeatherResult, { status: "unavailable" }>["reason"], detail?: string): WeatherResult =>
      cached && now - cached.retrievedAt <= MAX_STALE_MS ? ok(cached, true) : { status: "unavailable", reason, detail };

    // Never ask again before Expires, and never during a back-off.
    if (cached && now < cached.expiresAt) return ok(cached, false);
    if (now < this.blockedUntil) return fallback("rate-limited");

    const headers: Record<string, string> = { "User-Agent": userAgent(this.opts.contact), "Accept-Encoding": "gzip" };
    if (cached?.lastModified) headers["If-Modified-Since"] = cached.lastModified;

    let res;
    try {
      const f = this.opts.fetchImpl ?? (fetch as unknown as FetchLike);
      res = await f(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch (e) {
      return fallback("network", e instanceof Error ? e.name : "error");
    }

    if (res.status === 429 || res.status === 403) {
      this.blockedUntil = now + BACKOFF_MS;
      this.warn(`[weather] MET answered ${res.status}. Backing off for ${BACKOFF_MS / 60000} minutes.`);
      return fallback(res.status === 429 ? "rate-limited" : "http-error", String(res.status));
    }
    if (res.status === 203) this.warn("[weather] MET answered 203: this endpoint version is deprecated. Check the API news.");

    const expiresAt = parseHttpDate(res.headers.get("Expires")) ?? now + DEFAULT_TTL_MS;

    if (res.status === 304 && cached) {
      const refreshed: Entry = { ...cached, expiresAt, retrievedAt: now };
      this.cache.set(url, refreshed);
      return ok(refreshed, false);
    }
    if (res.status !== 200 && res.status !== 203) return fallback("http-error", String(res.status));

    let forecast: ParsedForecast | null = null;
    try { forecast = parseCompact(await res.json()); } catch { forecast = null; }
    if (!forecast) return fallback("bad-response");

    const entry: Entry = { forecast, retrievedAt: now, expiresAt, lastModified: res.headers.get("Last-Modified") };
    this.cache.set(url, entry);
    return ok(entry, false);
  }
}

function parseHttpDate(v: string | null): number | null {
  if (!v) return null;
  const t = Date.parse(v);
  return Number.isNaN(t) ? null : t;
}

let shared: WeatherClient | null = null;
/** Shared instance for server code. Never throws: failure comes back as "unavailable". */
export async function getWeatherForZone(zoneId: number): Promise<WeatherResult> {
  shared ??= new WeatherClient();
  try { return await shared.forZone(zoneId); }
  catch { return { status: "unavailable", reason: "bad-response" }; }
}

/** Same as getWeatherForZone, with the lodge's own point when it has one. Never throws. */
export async function getWeatherForLodge(lodgeId: string, zoneId: number): Promise<WeatherResult> {
  shared ??= new WeatherClient();
  try { return await shared.forLodge(lodgeId, zoneId); }
  catch { return { status: "unavailable", reason: "bad-response" }; }
}

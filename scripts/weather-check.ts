// scripts/weather-check.ts
// No network, no database. Checks the weather module against a saved sample.
import { readFileSync } from "node:fs";
import { WeatherClient, MAX_STALE_MS } from "@/lib/weather/client";
import { WEATHER_ANCHORS, WEATHER_LODGE_OVERRIDES } from "@/lib/weather/anchors";
import { ATTRIBUTION, buildUrl, parseCompact, truncate4, userAgent } from "@/lib/weather/met";

let failed = 0;
function check(name: string, ok: boolean) {
  if (!ok) { failed++; console.log(`FAIL  ${name}`); } else console.log(`ok    ${name}`);
}

const sample = JSON.parse(readFileSync("data/weather/sample-met-compact.json", "utf8"));
const T0 = Date.parse("2026-12-26T18:05:00Z");

// --- coordinates and URL
check("truncate keeps 4 decimals, no rounding", truncate4(36.81729999) === 36.8172 && truncate4(-1.28639) === -1.2863);
check("truncate is stable for 4-decimal values", truncate4(36.8172) === 36.8172 && truncate4(-2.6413) === -2.6413);
const url = buildUrl(-1.2863712, 36.8172999);
check("url is https and has 4 decimals", url.startsWith("https://api.met.no/") && url.endsWith("lat=-1.2863&lon=36.8172"));
let nan = false; try { truncate4(Number.NaN); } catch { nan = true; }
check("NaN coordinate is refused", nan);

// --- identity and attribution
check("user agent names the app and a contact", /^Swafaris\/\S+ \S+@\S+$/.test(userAgent(undefined)));
check("user agent uses WEATHER_CONTACT when given", userAgent("hello@example.com").endsWith("hello@example.com"));
check("blank contact falls back to default", userAgent("   ").includes("@"));
check("attribution has credit, licence link and a changes note",
  ATTRIBUTION.text.includes("MET Norway") && ATTRIBUTION.licenceUrl === "https://creativecommons.org/licenses/by/4.0/" && ATTRIBUTION.changesNote.length > 10);

// --- anchors
const ids = Object.keys(WEATHER_ANCHORS).map(Number);
check("15 zones present", ids.length === 15 && ids.every((n) => n >= 1 && n <= 15));
check("zone 6 uses the Nanyuki point, same as zone 5", WEATHER_ANCHORS[6]!.latitude === WEATHER_ANCHORS[5]!.latitude && WEATHER_ANCHORS[6]!.longitude === WEATHER_ANCHORS[5]!.longitude);
check("every other anchor is in Kenya and has 4 decimals at most", ids.every((n) => {
  const a = WEATHER_ANCHORS[n]!;
  return a.latitude > -5 && a.latitude < 5 && a.longitude > 33 && a.longitude < 42 &&
    truncate4(a.latitude) === a.latitude && truncate4(a.longitude) === a.longitude && a.sourceUrl.startsWith("https://");
}));
const csv = readFileSync("data/weather-anchors.csv", "utf8").trim().split("\n").slice(1);
check("csv has 15 rows", csv.length === 15);
check("csv coordinates match the code", csv.every((line) => {
  const c = line.split(",");
  const a = WEATHER_ANCHORS[Number(c[0])];
  if (!a) return false;
  return Number(c[3]) === a.latitude && Number(c[4]) === a.longitude;
}));

const ov = readFileSync("data/weather-lodge-overrides.csv", "utf8").trim().split("\n").slice(1);
check("override csv matches the code", ov.length === Object.keys(WEATHER_LODGE_OVERRIDES).length && ov.every((line) => {
  const c = line.split(",");
  const a = WEATHER_LODGE_OVERRIDES[c[0]];
  return !!a && Number(c[3]) === a.latitude && Number(c[4]) === a.longitude && Number(c[1]) === a.zoneId;
}));
check("override points are far from the zone 14 Watamu point", Object.values(WEATHER_LODGE_OVERRIDES).every((a) => Math.abs(a.latitude - WEATHER_ANCHORS[14]!.latitude) > 0.5));

// --- parsing
const p = parseCompact(sample)!;
check("sample parses", !!p && !!p.current);
check("current has temperature, wind and cloud", p.current!.temperatureC !== null && p.current!.windSpeedMs === 3.1 && p.current!.cloudPercent === 40);
check("forecast updated time is kept", p.updatedAt === "2026-12-26T17:34:00Z");
check("days are in order, at most 5, Nairobi dates", p.daily.length <= 5 && p.daily[0].date === "2026-12-26" && p.daily[1].date === "2026-12-27");
check("first day is partial", p.daily[0].coverageHours < 24);
check("rain is summed from hourly amounts", p.daily[1].rainMm === 1.2);
check("min is not above max", p.daily.every((d) => d.minC !== null && d.maxC !== null && d.minC <= d.maxC));
check("a day has a symbol", p.daily[1].symbolCode !== null);
check("garbage is refused", parseCompact({}) === null && parseCompact(null) === null && parseCompact({ properties: { timeseries: [] } }) === null);

async function main() {
// --- client behaviour
type Call = { url: string; headers: Record<string, string> };
function fakeNet(script: Array<{ status: number; expires?: string; lastModified?: string; body?: unknown; throws?: boolean }>) {
  const calls: Call[] = [];
  let i = 0;
  const fetchImpl = async (u: string, init: { headers: Record<string, string> }) => {
    calls.push({ url: u, headers: init.headers });
    const s = script[Math.min(i++, script.length - 1)];
    if (s.throws) throw new Error("offline");
    return {
      status: s.status,
      headers: { get: (n: string) => (n === "Expires" ? s.expires ?? null : n === "Last-Modified" ? s.lastModified ?? null : null) },
      json: async () => s.body ?? sample,
    };
  };
  return { calls, fetchImpl };
}
const quiet = () => {};
let now = T0;
const clock = () => now;

{
  now = T0;
  const net = fakeNet([{ status: 200, expires: new Date(T0 + 30 * 60e3).toUTCString(), lastModified: "Fri, 26 Dec 2026 17:34:00 GMT" }]);
  const w = new WeatherClient({ fetchImpl: net.fetchImpl, now: clock, warn: quiet });
  const r1 = await w.forZone(1);
  check("ok result is labelled as a forecast from MET", r1.status === "ok" && r1.label === "forecast" && r1.source === "MET Norway");
  check("result carries attribution and retrieved time", r1.status === "ok" && r1.attribution.licenceUrl.includes("creativecommons") && r1.retrievedAt === new Date(T0).toISOString());
  check("request sent a user agent with a contact", /@/.test(net.calls[0].headers["User-Agent"]) && net.calls[0].headers["User-Agent"].startsWith("Swafaris/"));
  check("first request has no If-Modified-Since", !("If-Modified-Since" in net.calls[0].headers));

  now = T0 + 10 * 60e3;
  const r2 = await w.forZone(1);
  check("no second request before Expires", net.calls.length === 1 && r2.status === "ok" && r2.cacheAgeSeconds === 600);

  now = T0 + 31 * 60e3;
  await w.forZone(1);
  check("after Expires the request is conditional", net.calls.length === 2 && net.calls[1].headers["If-Modified-Since"] === "Fri, 26 Dec 2026 17:34:00 GMT");
}
{
  now = T0;
  const net = fakeNet([{ status: 200, expires: new Date(T0 + 60e3).toUTCString() }, { status: 304, expires: new Date(T0 + 3600e3).toUTCString() }]);
  const w = new WeatherClient({ fetchImpl: net.fetchImpl, now: clock, warn: quiet });
  await w.forZone(2);
  now = T0 + 120e3;
  const r = await w.forZone(2);
  check("304 serves the cached forecast", r.status === "ok" && !r.stale && r.daily.length > 0);
}
{
  now = T0;
  const net = fakeNet([{ status: 200, expires: new Date(T0 + 60e3).toUTCString() }, { throws: true, status: 0 }]);
  const w = new WeatherClient({ fetchImpl: net.fetchImpl, now: clock, warn: quiet });
  await w.forZone(7);
  now = T0 + 2 * 3600e3;
  const r = await w.forZone(7);
  check("network failure serves a recent copy marked stale", r.status === "ok" && r.stale);
  now = T0 + MAX_STALE_MS + 120e3;
  const r2 = await w.forZone(7);
  check("a copy older than the limit is not served", r2.status === "unavailable" && r2.reason === "network");
}
{
  now = T0;
  const net = fakeNet([{ throws: true, status: 0 }]);
  const w = new WeatherClient({ fetchImpl: net.fetchImpl, now: clock, warn: quiet });
  const r = await w.forZone(10);
  check("network failure with no cache is unavailable, not a throw", r.status === "unavailable" && r.reason === "network");
}
{
  now = T0;
  const warnings: string[] = [];
  const net = fakeNet([{ status: 429 }, { status: 200 }]);
  const w = new WeatherClient({ fetchImpl: net.fetchImpl, now: clock, warn: (m) => warnings.push(m) });
  const r = await w.forZone(12);
  check("429 is reported as rate-limited", r.status === "unavailable" && r.reason === "rate-limited" && warnings.length === 1);
  now = T0 + 60e3;
  await w.forZone(12);
  check("no new request during the back-off", net.calls.length === 1);
  now = T0 + 11 * 60e3;
  const r3 = await w.forZone(12);
  check("requests resume after the back-off", net.calls.length === 2 && r3.status === "ok");
}
{
  now = T0;
  const warnings: string[] = [];
  const net = fakeNet([{ status: 203 }]);
  const w = new WeatherClient({ fetchImpl: net.fetchImpl, now: clock, warn: (m) => warnings.push(m) });
  const r = await w.forZone(13);
  check("203 still works and logs a deprecation warning", r.status === "ok" && warnings.some((m) => m.includes("203")));
}
{
  now = T0;
  const net = fakeNet([{ status: 200, body: { nothing: true } }]);
  const w = new WeatherClient({ fetchImpl: net.fetchImpl, now: clock, warn: quiet });
  const r = await w.forZone(15);
  check("an unreadable response is unavailable", r.status === "unavailable" && r.reason === "bad-response");
}
{
  const net = fakeNet([{ status: 200 }]);
  const w = new WeatherClient({ fetchImpl: net.fetchImpl, now: clock, warn: quiet });
  const r99 = await w.forZone(99);
  check("unknown zone makes no request", r99.status === "unavailable" && r99.reason === "no-anchor" && net.calls.length === 0);
  await w.forLodge("severin-sea-lodge-mombasa", 14);
  await w.forLodge("hemingways-watamu-watamu", 14);
  check("a Mombasa lodge and a Watamu lodge ask for different points", net.calls.length === 2 && net.calls[0].url !== net.calls[1].url && net.calls[0].url.includes("lat=-4.0000"));
}

}

main().then(() => {
  console.log(failed ? `\n${failed} CHECK(S) FAILED` : "\nALL CHECKS PASSED");
  process.exit(failed ? 1 : 0);
});

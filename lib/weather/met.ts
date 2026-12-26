// lib/weather/met.ts
// MET Norway Locationforecast 2.0 (compact). Server use only: MET's terms say not to
// call the API from browsers, so this module must only be imported by server code.
//
// Rules from MET's terms that this file enforces:
//  - A User-Agent that names the app and gives a contact (WEATHER_CONTACT env var).
//  - Coordinates cut (not rounded) to 4 decimals.
//  - No request before the Expires time; If-Modified-Since with the last Last-Modified.
//  - 429 and 403: back off, do not retry quickly. 203: log a deprecation warning.
//  - HTTPS only.
import type { Attribution, CurrentConditions, DailyForecast } from "./types";

export const MET_ENDPOINT = "https://api.met.no/weatherapi/locationforecast/2.0/compact";
export const APP_NAME = "Swafaris/0.1";
/** Used only if WEATHER_CONTACT is not set. This address is already public on the legal pages. */
export const DEFAULT_CONTACT = "swafaris.journeys@gmail.com";

export const ATTRIBUTION: Attribution = {
  text: "Weather data from MET Norway",
  licenceName: "CC BY 4.0",
  licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
  changesNote: "Reformatted and summarised by Swafaris: hourly values grouped into days (Nairobi time).",
};

export function userAgent(contact: string | undefined = process.env.WEATHER_CONTACT): string {
  const c = (contact ?? "").trim() || DEFAULT_CONTACT;
  return `${APP_NAME} ${c}`;
}

/** Cut to at most 4 decimals without rounding (rounding via floats can move the digit). */
export function truncate4(n: number): number {
  if (!Number.isFinite(n)) throw new Error("coordinate is not a finite number");
  const s = n.toFixed(8);
  const dot = s.indexOf(".");
  return Number(s.slice(0, dot + 5));
}

export function buildUrl(lat: number, lon: number): string {
  return `${MET_ENDPOINT}?lat=${truncate4(lat).toFixed(4)}&lon=${truncate4(lon).toFixed(4)}`;
}

type Details = Record<string, number | undefined>;
type Block = { summary?: { symbol_code?: string }; details?: Details };
type Step = {
  time: string;
  data?: { instant?: { details?: Details }; next_1_hours?: Block; next_6_hours?: Block; next_12_hours?: Block };
};
type MetBody = { properties?: { meta?: { updated_at?: string }; timeseries?: Step[] } };

export type ParsedForecast = {
  updatedAt: string | null;
  current: CurrentConditions | null;
  daily: DailyForecast[];
};

const NAIROBI_OFFSET_MS = 3 * 3600 * 1000; // Africa/Nairobi is UTC+3 all year.
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

function localParts(iso: string): { date: string; hour: number } | null {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return null;
  const d = new Date(t + NAIROBI_OFFSET_MS);
  return { date: d.toISOString().slice(0, 10), hour: d.getUTCHours() };
}

export function parseCompact(body: unknown, maxDays = 5): ParsedForecast | null {
  const b = body as MetBody;
  const series = b?.properties?.timeseries;
  if (!Array.isArray(series) || series.length === 0) return null;

  const first = series[0];
  const d0 = first.data?.instant?.details ?? {};
  const current: CurrentConditions = {
    time: first.time,
    temperatureC: num(d0.air_temperature),
    windSpeedMs: num(d0.wind_speed),
    windFromDeg: num(d0.wind_from_direction),
    cloudPercent: num(d0.cloud_area_fraction),
    humidityPercent: num(d0.relative_humidity),
    symbolCode: first.data?.next_1_hours?.summary?.symbol_code ?? first.data?.next_6_hours?.summary?.symbol_code ?? null,
  };

  type Acc = { temps: number[]; rain: number; hours: number; symbol: string | null; symbolDist: number };
  const days = new Map<string, Acc>();
  for (const step of series) {
    const p = localParts(step.time);
    if (!p) continue;
    const acc = days.get(p.date) ?? { temps: [], rain: 0, hours: 0, symbol: null, symbolDist: 99 };
    const t = num(step.data?.instant?.details?.air_temperature);
    if (t !== null) acc.temps.push(t);
    // Hourly steps carry next_1_hours; later steps are 6 hours apart and carry next_6_hours.
    const n1 = step.data?.next_1_hours;
    const n6 = step.data?.next_6_hours;
    const block = n1 ?? n6;
    if (block) {
      acc.rain += num(block.details?.precipitation_amount) ?? 0;
      acc.hours += n1 ? 1 : 6;
      const code = block.summary?.symbol_code ?? null;
      const dist = Math.abs(p.hour - 12);
      if (code && dist < acc.symbolDist) { acc.symbol = code; acc.symbolDist = dist; }
    }
    days.set(p.date, acc);
  }

  const daily: DailyForecast[] = [...days.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .slice(0, maxDays)
    .map(([date, a]) => ({
      date,
      minC: a.temps.length ? Math.min(...a.temps) : null,
      maxC: a.temps.length ? Math.max(...a.temps) : null,
      rainMm: Math.round(a.rain * 10) / 10,
      symbolCode: a.symbol,
      coverageHours: Math.min(a.hours, 24),
    }));

  return { updatedAt: b.properties?.meta?.updated_at ?? null, current, daily };
}

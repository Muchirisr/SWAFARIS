// lib/weather/types.ts
// Plain types for the weather module. No framework imports.

export type WeatherAnchor = {
  zoneId: number;
  zoneName: string;
  place: string;
  /** Already limited to 4 decimals. */
  latitude: number;
  longitude: number;
  sourceUrl: string;
  status: "provisional" | "verified";
};

export type CurrentConditions = {
  /** ISO time of the forecast step this reading belongs to. */
  time: string;
  temperatureC: number | null;
  windSpeedMs: number | null;
  windFromDeg: number | null;
  cloudPercent: number | null;
  humidityPercent: number | null;
  symbolCode: string | null;
};

export type DailyForecast = {
  /** Local date in Africa/Nairobi, YYYY-MM-DD. */
  date: string;
  minC: number | null;
  maxC: number | null;
  /** Forecast rain total in mm. This is an amount, not a chance. */
  rainMm: number;
  symbolCode: string | null;
  /** How many hours of the day the forecast covers (less than 24 on the first and last day). */
  coverageHours: number;
};

export type Attribution = {
  text: string;
  licenceName: string;
  licenceUrl: string;
  changesNote: string;
};

export type WeatherOk = {
  status: "ok";
  source: "MET Norway";
  anchor: { zoneId: number; zoneName: string; place: string; status: WeatherAnchor["status"] };
  /** When MET says the forecast was produced. */
  forecastUpdatedAt: string | null;
  /** When we last got it from MET. */
  retrievedAt: string;
  cacheAgeSeconds: number;
  /** True when MET could not be reached and an older copy is being served. */
  stale: boolean;
  current: CurrentConditions | null;
  daily: DailyForecast[];
  attribution: Attribution;
  /** Always "forecast". A label for the UI so it is never read as an observation. */
  label: "forecast";
};

export type WeatherUnavailable = {
  status: "unavailable";
  reason:
    | "no-anchor"
    | "anchor-needs-verification"
    | "network"
    | "http-error"
    | "rate-limited"
    | "bad-response";
  detail?: string;
};

export type WeatherResult = WeatherOk | WeatherUnavailable;

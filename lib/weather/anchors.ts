// lib/weather/anchors.ts
// One weather point per JSE zone. Lodges have no coordinates in the schema, and MET's
// model grid outside the Nordic area is about 9 km, so one point per zone is enough
// for a first version. Every value is traced in data/weather-anchors.csv.
// Zone 6 shares the Nanyuki point with zone 5 by the founder's decision.
import type { WeatherAnchor } from "./types";

const A = (
  zoneId: number, zoneName: string, place: string,
  latitude: number, longitude: number, sourceUrl: string,
): WeatherAnchor => ({ zoneId, zoneName, place, latitude, longitude, sourceUrl, status: "provisional" });

export const WEATHER_ANCHORS: Record<number, WeatherAnchor | null> = {
  1: A(1, "Nairobi", "Nairobi city", -1.2863, 36.8172, "https://www.wikipedia.org/wiki/Nairobi"),
  2: A(2, "Naivasha", "Lake Naivasha", -0.7685, 36.3506, "https://www.wikipedia.org/wiki/Lake_Naivasha"),
  3: A(3, "Nakuru (incl. Elementaita)", "Lake Nakuru National Park", -0.3667, 36.0833, "https://www.keybiodiversityareas.org/site/factsheet/6439"),
  4: A(4, "Aberdare", "Aberdare National Park", -0.43, 36.7325, "https://en.wikipedia.org/wiki/Aberdare_National_Park"),
  5: A(5, "Laikipia South", "Nanyuki", 0.0062, 37.0739, "https://www.geodatos.net/en/coordinates/kenya/nanyuki"),
  6: A(6, "Laikipia North/West", "Nanyuki (shared with zone 5, founder decision 2026-12-27)", 0.0062, 37.0739, "https://www.geodatos.net/en/coordinates/kenya/nanyuki"),
  7: A(7, "Samburu", "Samburu National Reserve", 0.618, 37.53, "https://en.wikipedia.org/wiki/Samburu_National_Reserve"),
  8: A(8, "Mara East", "Greater Mara (KBA centre)", -1.357, 35.307, "https://www.keybiodiversityareas.org/site/factsheet/6440"),
  9: A(9, "Mara North/West", "Mara Triangle", -1.4065, 34.9065, "https://www.wikipedia.org/wiki/Mara_Triangle"),
  10: A(10, "Amboseli", "Amboseli National Park", -2.6413, 37.248, "https://www.wikipedia.org/wiki/Amboseli"),
  11: A(11, "Tsavo West", "Tsavo West National Park", -2.8333, 38.1667, "https://www.keybiodiversityareas.org/site/factsheet/6415"),
  12: A(12, "Tsavo East", "Tsavo East National Park", -2.7786, 38.7716, "https://en.wikipedia.org/wiki/Tsavo_East_National_Park"),
  13: A(13, "Coast South", "Diani Beach", -4.3222, 39.575, "https://en.wikipedia.org/wiki/Diani_Beach"),
  14: A(14, "Coast North", "Watamu", -3.3533, 40.0209, "https://www.geodatos.net/en/coordinates/kenya/watamu"),
  15: A(15, "Mara Central", "Maasai Mara National Reserve", -1.49, 35.1438, "https://en.wikipedia.org/wiki/Masai_Mara"),
};

/**
 * Weather-only exceptions by lodge id. Zone 14 (JSE) holds Watamu and three Mombasa north-coast
 * hotels about 100 km apart. The JSE zone map is a locked engine file, so the split is made here
 * and affects weather only. Traced in data/weather-lodge-overrides.csv.
 */
const BAMBURI = A(14, "Coast North", "Bamburi (Mombasa north coast)", -4.0, 39.717, "https://en.wikipedia.org/wiki/Bamburi");
export const WEATHER_LODGE_OVERRIDES: Record<string, WeatherAnchor> = {
  "prideinn-flamingo-beach-resort-spa-mombasa": BAMBURI,
  "severin-sea-lodge-mombasa": BAMBURI,
  "travellers-beach-hotel-spa-mombasa": BAMBURI,
};

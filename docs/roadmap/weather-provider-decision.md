# Weather provider decision (3C-core)

Decided by Muchiri on 2026-12-26: **MET Norway, Locationforecast 2.0 (compact)**.

## Why
- Free, including commercial use, under CC BY 4.0. [MET terms, read 2026-12-26]
- Covers the whole globe for about 9 to 10 days. Outside the Nordic area the model is ECMWF's high-resolution model at about 9 km, updated four times a day. [MET data model page]
- Open-Meteo's free tier is non-commercial only. OpenWeatherMap's commercial terms for the free plan were unclear. Both were left out for that reason.

## What the code must do (all enforced in `lib/weather/` and tested in `scripts/weather-check.ts`)
1. Send a `User-Agent` with the app name and a contact. The contact comes from the `WEATHER_CONTACT` environment variable. If it is not set, the code falls back to `swafaris.journeys@gmail.com`, which is already public on the legal pages. Change it by changing the variable, no code edit.
2. Cut coordinates to 4 decimals (cut, not rounded).
3. Cache. Do not call before the `Expires` time. Use `If-Modified-Since` with the last `Last-Modified`.
4. On 429 or 403, stop asking for 10 minutes. On 203, log a deprecation warning.
5. Server only. MET asks that browsers do not call the API, so pages must get weather from our own server code.
6. Show the credit "Weather data from MET Norway", link the CC BY 4.0 licence, and say what was changed. Show when the data was retrieved.
7. Do not use the name "Yr" and do not imply MET made Swafaris.

## Accuracy caveats (these shape the design)
- Studies compare the underlying models, not MET itself. Over Africa, ECMWF did better than GFS on short time scales, but both under-estimate rain in tropical Africa and show bias over the East African highlands. [source in the 2026-12-26 research; not re-checked line by line]
- So: rain is shown as an amount in mm in a forecast, never as a promise. Short range only (five days). Always labelled "forecast". Nothing here predicts a month or a season.
- The compact format has no rain probability field. The saved sample and the live compact page showed only `precipitation_amount`. If a probability is wanted later, check the MET "complete" format first. Do not invent one.

## Fields used (checked against a live compact response on 2026-12-26)
`properties.meta.updated_at`; per time step `data.instant.details`: `air_temperature`, `wind_speed`, `wind_from_direction`, `cloud_area_fraction`, `relative_humidity`; `data.next_1_hours` and `data.next_6_hours`: `summary.symbol_code` and `details.precipitation_amount`. `next_12_hours` has a symbol only.

## Test data
`data/weather/sample-met-compact.json` is a **synthetic** file in the same shape. Its values are invented. It exists so tests run without the internet.

## Open items
- Anchors are provisional. Sources and notes are in `data/weather-anchors.csv`. Zone 6 (Laikipia North/West) has no sourced point and returns "needs verification".
- Zone 14 also holds three Mombasa hotels about 100 km from the Watamu anchor. They need their own point or a zone decision.
- Mara East, Mara North/West and Mara Central use three different points (a regional centre, the Mara Triangle and the reserve centre). Muchiri to confirm they match how the zones are meant to be used.
- A human with authority must accept MET's terms of service. Muchiri to confirm this.
- Set `WEATHER_CONTACT` in Vercel (Production and Preview) when the final contact address is chosen.

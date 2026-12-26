# Swafaris roadmap

Owner: Muchiri. Last updated: 2026-12-26.
Basis: `docs/roadmap/phase-audit-2026-12-26.md` (the audit, with its evidence tags and open questions).
This is the central roadmap. Only Muchiri changes the order or scope. A phase starts only on his explicit approval, one phase at a time.

## Decisions recorded (Muchiri, 2026-12-26)

1. All 11 proposed changes (R1 to R11) in the audit are approved.
2. The Experiences Knowledge Base is the first part of Phase 3 (3A). It is not a "Phase 2" close-out.
3. Month-by-month seasonal suitability comes **before** Phase 4.
4. Work starts with the weather module.
5. Established scoring is unchanged. STM, EDF, SME, JSE and SRE stay locked. Any change to them needs a named, approved exception.

## Names in use (R1)

| Name | Meaning | Status |
|---|---|---|
| Lodge Knowledge Base | The 70-lodge ingestion, one region at a time | Closed |
| Product Build (Phase II) | Persistence, lead capture, responsive pass, data scaling, AI decision point, shareable journeys | Closed. The AI layer is built and off |
| Phases 3 to 10 | The long-term roadmap below | Open |

The bare label "Phase 2" is retired. The old use of "Phase 5" for lodge ingestion is retired.

## Order of work (approved)

| Step | Work | Needs |
|---|---|---|
| 0 | Name reconciliation (this document) | Done |
| 1 | **3C-core: weather module**, standalone, takes coordinates, no screens | Provider choice (Muchiri) |
| 2 | **3A: Experiences Knowledge Base** | Vocabulary decisions (M0) |
| 3 | **3B: Destination Knowledge Base and relationships** | 3A schema pattern. Supplies coordinates |
| 4 | **3C-wiring:** attach forecasts to destinations, activity suitability | Steps 1 to 3 |
| 5 | **Measurement:** cookieless events and a "does this feel like you?" prompt | Privacy-page change first |
| 6 | **Phase 5 core:** month-by-month destination suitability and a travel-month question | Engine exception for onboarding and STM inputs, if the question feeds scoring |
| 7 | **Phase 4:** extend sequencing to destinations and experiences | Engine exceptions, named one by one |
| 8 | Phase 5 remainder: wildlife seasonality, packing guidance, forecast-informed adjustments | Step 6 |
| 9 | Phase 6 (with admin tool and legal gate), then 7, 8, 9, 10 | See below |

Not a timetable. Each step waits for the one it depends on and for Muchiri's go-ahead.

**Cross-phase, always on:**
- Provenance on every fact: verified, provisional, unverified. Estimates and AI-written text are labelled and kept apart from verified facts.
- Data maintenance (R6): rates (365-day rule), photo permissions, access and operating facts, availability links. Each has an owner (Muchiri) and a re-check date.
- Security, traveller privacy, caching, error handling, cost tracking, documentation.
- Architecture that can later hold more than one country. Do not hard-code Kenya where a field can hold a country.

## Phase 3, split into three parts (R3)

### 3C-core: weather module (first)

- **Purpose and value:** a trustworthy forecast for any coordinates, kept apart from verified operating information. It is the base for "what will it be like when I go".
- **Scope:** server-only code. Input: latitude, longitude. Output: current conditions, a daily forecast of a few days (temperature, rain chance and amount where available, wind), forecast time, age of the data, source name and attribution. A cache that respects the provider's headers. A defined behaviour when the provider fails.
- **Exclusions:** no screens, no database tables, no traveller data sent to the provider, no activity suitability, no seasonal climate, no alerts.
- **Dependencies:** a provider chosen by Muchiri. Coordinates are supplied by the caller. Lodges have no coordinates in the schema today.
- **Database and schema:** none.
- **Backend:** one module behind a small interface so the provider can be swapped. Tests run on saved sample responses, never on the live service.
- **Frontend:** none.
- **External services:** one weather provider. Terms and cost recorded in the decision note before building.
- **Complexity:** medium.
- **Cost and upkeep:** provider cost (see the provider note), watching for terms changes.
- **Acceptance:** a forecast for any valid coordinates, with source, attribution, forecast time and cache age. A provider failure never breaks a page and returns a clear "unavailable". Every response is labelled "forecast". Tests pass without network access.
- **Testing:** saved-response tests, a failure test, a stale-cache test, a check that the identifying User-Agent and attribution are always present.
- **Risks:** terms or price change; forecasts for East African rainfall are less reliable than for temperature (see the provider note), so rain is shown as a chance, never a promise; the provider being unreachable at request time.
- **Definition of done:** merged, checks green, provider decision note in the repo, no engine file touched.

### 3A: Experiences Knowledge Base

- **Purpose and value:** experiences (a game drive, a balloon flight, a guided walk, a cultural visit) as records, so they can be linked to lodges, destinations, seasons and weather.
- **Scope:** an experience record with name, type, typical duration, access notes, season notes and provenance; links to lodges. First records come only from facts already in the lodge files.
- **Exclusions:** no prices, no availability, no booking, no scoring changes.
- **Dependencies:** M0 vocabulary decisions.
- **Database and schema:** additive tables and a lodge link. SQL written by hand, run by Muchiri.
- **Backend:** an import script and a read-only audit script.
- **Frontend:** none required.
- **Complexity:** medium.
- **Acceptance:** every record has a source and a status; unknowns are marked `REQUIRES_VERIFICATION`; an audit lists records without a source; existing gate steps unchanged.
- **Risks:** inventing facts to fill records; vocabulary sprawl.
- **Definition of done:** migration applied, records imported, audit clean, gate and checks green.

### 3B: Destination Knowledge Base and relationships

- **Purpose and value:** structured places (parks, reserves, conservancies, lakes, towns, gateways) that lodges and experiences belong to, with travel relationships between them.
- **Scope:** destination records with coordinates and provenance; each lodge linked to one primary destination; destination-to-destination travel time **copied from the existing matrix**, not re-estimated; access and operating facts with a status on each.
- **Exclusions:** no change to how the engine scores routes; no new travel-time estimates.
- **Dependencies:** 3A pattern; the zone map in `lib/jse/regionTravel.ts`.
- **Complexity:** medium to large.
- **Acceptance:** all 70 lodges linked; the 2 unplaced lodges reported by name; all 105 zone pairs reproduced identically in a parity test; no traveller-visible fact without `verified`.
- **Risks:** coordinates entered from memory (they must come from a stated source); the 8 placements that still need verification.
- **Definition of done:** migration applied, links complete, parity test in the gate.

### 3C-wiring and activity suitability

- Attach forecasts to destinations. Rule-based labels for experiences (for example "rain likely, consider an indoor option"), written down and tested, labelled as forecast guidance and never a promise.
- **Acceptance:** rules documented and tested; wording reviewed by Muchiri.

**Optional in Phase 3:** a read-only destination page; a usage and cost counter for the weather provider.
**Deferred out of Phase 3:** month-by-month climate (Phase 5 core); using destinations in route scoring (Phase 4); partner-supplied data (Phase 9).

## Measurement step (R5)

Cookieless counts of funnel steps and an optional "does this feel like you?" answer. **Needs:** the privacy page changed first and lawyer-reviewed wording, and a migration for the feedback answer. Nothing is collected until then.

## Phase 5 core (R11)

Month-by-month suitability per destination; a travel-month question in onboarding. If the answer influences scoring it touches STM inputs, which needs a named exception. Month data comes from a stated climate source, tagged as estimate, not from forecasts.

## Phase 4: journey intelligence (R4)

Not a rebuild. Sequencing, fatigue, journey roles and explainable text already exist at lodge level. Phase 4 extends them to destinations and experiences, and adds checks for poor destination combinations. Each engine change needs its own approved exception.

## Phases 6 to 10 (summary only until their turn)

- **Phase 6, booking and operations:** supplier records, booking requests and status, payments (M-Pesa and international), commission tracking, amendments and refunds. A lean, partly manual model first. **Required before it starts:** an admin and back-office screen (R7) and a legal and compliance gate (R8): lawyer review of the legal pages, the ODPC decision, payment, cancellation and refund terms. The enquiry and booking record is designed once, with the supplier's view added in Phase 9 (R9).
- **Phase 7, accounts and continuity:** accounts, saved preferences, trip documents, pre-departure and in-trip access, feedback. Shared journey links already exist (R10), so this phase adds accounts and group editing, not links.
- **Phase 8, adaptive intelligence:** feedback and outcome data, predicted versus actual fit, version-controlled improvements. No uncontrolled learning, no silent change to scoring.
- **Phase 9, partner and B2B:** partner dashboards, supplier profile management, agency access, approved APIs.
- **Phase 10, pan-African expansion:** more countries on the same destination and experience architecture, cross-border journeys.

## Open decisions

1. The weather provider (see the provider note, to be added when Muchiri chooses).
2. M0 vocabulary for experiences and destinations: types, how a destination is defined, what counts as a primary destination for a lodge.
3. Where coordinates come from (a stated, citable source, never from memory).
4. The lodge-id naming exception (`swafaris_ke_mara_lenchada_002`, `swafaris_ke_mara_explore_nature_001`): rename now or leave.

# Swafaris phase audit and roadmap review

Date: 2026-12-26. Repository state audited: `main` at `9ed2798` (178 commits).
Status of this document: **PROPOSAL.** It changes no code, data, schema or scoring, and it does not replace any roadmap. Nothing here is approved until Muchiri says so.

## How to read the evidence tags

- **[repo]** Checked in the repository on `main`.
- **[notes]** Taken from the project notes (earlier conversations). Not re-checked against live systems.
- **[unverified]** Could not be checked from where this audit ran. The audit has no access to the live database, Vercel or the Supabase dashboard.

---

## 1. The phase labels do not describe the same work

Five different uses of "phase" appear in the history. They must not be merged.

| Label | What it meant | Source |
|---|---|---|
| "Phase 2 / Experiences Knowledge Base" | The earlier roadmap's second phase | Earlier roadmap discussions |
| "Phase 5 region scoping" | The lodge ingestion, one region at a time (Nakuru, Naivasha, Aberdare, Coast ...). A different "Phase 5" from the roadmap's Seasonal phase | [notes] standing notes |
| "Phase II" (Roman numerals) | The product build: persistence, lead capture, responsive pass, data scaling, AI decision point, shareable journeys | [notes] |
| "Phase 2 as backend migration" | Recent wording. Closest match is Phase II item 1 (persistence on Supabase). **Needs Muchiri's confirmation** | Recent discussions |
| Phases 3 to 10 | The proposed long-term roadmap | This assignment |

**Recommendation:** retire the bare label "Phase 2". Use exact names: *Lodge Knowledge Base* (ingestion, closed), *Product Build (Phase II)*, and the numbered long-term phases below. The old "Phase 5" must stop meaning ingestion, because the new roadmap uses Phase 5 for Seasonal, Weather and Wildlife.

---

## 2. Verified Phase 2 completion report

### 2a. Lodge Knowledge Base (ingestion)

| Deliverable | Status | Evidence |
|---|---|---|
| 70 lodges in 10 region folders | **Complete** | [repo] 70 files in `data/knowledge-base`, 70 distinct ids, all `country: "Kenya"` |
| Regions: Maasai Mara 12, Coast 13, Laikipia 9, Aberdare 7, Amboseli 7, Naivasha 6, Nakuru 5, Samburu 4, Tsavo 4, Nairobi 3 | **Complete** | [repo] |
| Per-lodge layers: experience DNA, narrative, operational intelligence, traveller matches, journey intelligence, recommendation notes, pairings, data quality | **Complete in schema and in all 70 data files** | [repo] `prisma/schema.prisma`, data files |
| Ontology governance (vocabulary, tiers, journey roles) | **Complete** | [repo] `lib/ontology/vocabulary.ts`, vocabulary audit in the gate |
| Photos for all 70 lodges | **Complete files; permissions incomplete** | [repo] 70 files. [notes] 9 of 70 with a recorded source. Outreach in progress |
| Checked nightly rates | **Partial** | [repo] 33 lodge rows in `data/lodge-rates.csv`. [notes] 20 verified, 7 held back, 37 lodges with no rate row |
| Live database matches the data files | **[unverified]** | The audit cannot query the database |

**Conflict found:** the notes say Samburu was "parked, no lodges arrived". The repo has **4 Samburu lodge files** and a Samburu zone in the route map. The notes are stale. Whether the 4 are imported into the live database is [unverified].

### 2b. Is the "Experiences Knowledge Base" implemented?

**No, not in the sense the name suggests.** What exists is a *lodge* knowledge base with an "experience DNA" layer for each lodge (emotional tone, energy type, pace, journey role, scores). The schema has **no table for experiences as things a traveller does** (a game drive, a balloon flight, a guided walk, a cultural visit). Activities appear only as free text inside the lodge files. The `ExperienceCard` model is the journey card shown to a traveller, not a knowledge-base record.

My reading, for Muchiri to confirm: the Lodge Knowledge Base with its experience layer is complete. An Experiences Knowledge Base as its own set of records is **not started**.

### 2c. Product Build (Phase II) items

| Item | Status | Evidence |
|---|---|---|
| 1. Foundations and persistence | Done | [repo] 5 migrations, persisted blueprints, atomic save |
| 2. Lead capture | Done | [repo] validation, consent, email, enquiry linked to journey |
| 3. Responsive pass and design | Done, ongoing refinement | [repo] |
| 4. Data model scaling (queryable lodge store) | **Done in effect** | [repo] lodges are in Postgres with relational layers. The notes still list it "not started". Update the notes |
| 5. AI decision point | **Built, off by default** | [repo] `lib/narrative`, behind `NARRATIVE_ENABLED`. No Claude key tested [notes] |
| 6. Shareable journey URLs | Done | [repo] |
| Geography-aware sequencing | Done | [repo] `lib/jse/regionTravel.ts` |

### 2d. Other state worth recording

- Beta launch for paying travellers is planned for about 2027-01-10 [notes].
- The 26-step gate and the GitHub checks cover logic, not the live database [repo].
- There is no analytics, funnel measurement or feedback collection. The privacy page says so [repo].

**Verdict:** the Lodge Knowledge Base and the Product Build are complete enough to build on. The Experiences Knowledge Base is a gap that Phase 3 depends on (see section 4).

---

## 3. What already belongs to later phases

| Roadmap phase | Already present | Gap |
|---|---|---|
| 4 Journey intelligence | Multi-lodge sequencing with road-hours between 15 zones (105 pairs), travel fatigue, journey roles, at most 2 lodges per region, explainable role sentences and "why this fits" text [repo] | Works at lodge level. No destination or experience level. 2 lodges unplaced, 8 placements need verification [repo] |
| 5 Seasonal | Free-text `seasonalAccessibility` and `rainySeasonImpact` per lodge [repo] | Imported but **never read by any code** [repo]. No month-level data, no travel-date input |
| 6 Booking | Enquiry form, consent, WhatsApp concierge link, email notice [repo] | No suppliers, availability, payments, bookings or admin screen |
| 7 Accounts and continuity | Persisted journeys with a private share link [repo] | No accounts, no saved preferences |
| 8 Adaptive intelligence | Nothing | No events, feedback or outcome data |
| 9 Partner platform | Nothing | |
| 10 Pan-African | `country` field on every lodge [repo] | Zones, vocabulary and rules are Kenya-specific |

---

## 4. Architecture dependencies and technical debt

**Blocking for Phase 3**
1. **Geography lives in code, not the database.** The 15 zones and the road-hours matrix are in `lib/jse/regionTravel.ts`, keyed by lodge id. There is no destination record. Phase 3 needs a destination table that the route map can later read from, without changing what the engine does today.
2. **No experience entity.** Phase 3 asks for "relationships with existing lodges and experiences" and "weather-related activity suitability". Both need something to attach to. Today there is nothing.
3. **Pairings are free text.** The 206 pairing rows name their partner as a sentence (for example "Great Rift Valley Lakes (Naivasha/Nakuru)"), not as a link to a record.

**Debt that matters**
4. **Two price systems.** The legacy `priceRangeMinUsd/MaxUsd` columns and the new checked-rate fields both exist [repo]. The notes already list dropping the legacy pair after beta.
5. **Two lodge ids break the slug pattern**: `swafaris_ke_mara_lenchada_002` and `swafaris_ke_mara_explore_nature_001` [repo]. Photo files are named by id, so a rename touches data, photos and the route map.
6. **Provenance is uneven.** Rates carry a status (verified, provisional, unverified). Operational facts such as transfer times, access and seasonal notes do not [repo]. The cross-phase standard (verified fact versus estimate versus AI text) is only met for prices.
7. **Rates go stale.** Rates expire after 365 days by rule. No process or reminder exists to re-check them [repo].
8. **The initial migration is not in git** [notes]. The database has it, the repository does not. Decided earlier to leave the gap.
9. **Smaller items [repo]:** two `as any` casts (`lib/security/rateLimit.ts`, `lib/journey/getSharedJourney.ts`). Zero `TODO` or `console.log` remain. Generation latency of 14 to 50 seconds was seen earlier [notes] and deprioritised.
10. **Locked engines.** STM, EDF, SME, JSE and SRE are locked. Phase 4 work on them needs a named, approved exception each time.

---

## 5. Review of the proposed Phases 3 to 10

### Conflicts and overlaps

1. **Phase 4 largely exists at lodge level.** Sequencing, fatigue, roles and explainable text are built. Calling Phase 4 a build-from-scratch would duplicate work. **Recommend** redefining it as "extend sequencing from lodges to destinations and experiences". Do not rebuild what exists.
2. **Phase 3 depends on an Experiences Knowledge Base that does not exist** (see 2b and 4.2).
3. **Phase 3 contains three jobs.** Destinations, relationships, and live weather are different in risk and cost. Weather adds an external provider, caching, cost and freshness rules.
4. **Phase 5 reaches into Phase 3 and Phase 4.** "Forecast-informed itinerary adjustments" overlaps live forecasts (3) and sequencing (4). Keep forecasts in 3 as *information* only. Let 5 own date-sensitive *recommendations*.
5. **Phase 7 repeats shipped work.** "Group and shared journeys" overlaps the private share links already live.
6. **Phase 9 and Phase 6 describe the same workflows from two sides.** Design the enquiry and booking record once, with a supplier view added later.

### Missing pieces

7. **A measurement foundation.** Phase 8 needs events and feedback, but nothing collects them. The privacy page promises no analytics. Cookieless counting and a "does this feel like you?" prompt need a privacy-page change first. **Recommend** a small "Measurement" step before Phase 4, because the beta is the first chance to learn.
8. **A data-maintenance routine.** Rates, photo permissions, availability links and operating facts all expire. No phase owns keeping them current.
9. **An admin or back-office screen.** Phase 6 is meant to be partly manual. Manual workflows need somewhere to run: a lead list, quote status, supplier contacts. None exists.
10. **A legal and compliance gate** before Phase 6 and Phase 7: lawyer review of the legal pages (open), ODPC registration (undecided), payment terms and refund terms, and traveller documents.
11. **Date input.** Phase 5 needs a travel month or dates from the traveller. The onboarding does not ask for it. This also affects Phase 3's weather ("which dates?").

### Ordering questions for Muchiri

- Seasonal matching (Phase 5) was agreed "after the beta". Destination sequencing in Phase 4 is date-dependent (migration, rains). **Question:** pull the core of Phase 5 (month-by-month suitability) ahead of Phase 4, or accept Phase 4 results that ignore the month?
- Is the Experiences Knowledge Base a **Phase 2 close-out** or a **Phase 3A** item? I recommend Phase 3A, so the label "Phase 2" can close.

### Recommended changes to the roadmap (for approval)

| # | Change | Why |
|---|---|---|
| R1 | Retire the bare "Phase 2" label. Name the closed work "Lodge Knowledge Base" and "Product Build (Phase II)" | Five meanings in use |
| R2 | Insert **Phase 3A: Experiences Knowledge Base** ahead of destinations | Phase 3 depends on it |
| R3 | Split Phase 3 into **3A experiences, 3B destinations and relationships, 3C weather** | Different risk and cost |
| R4 | Redefine Phase 4 as extending existing sequencing to destinations and experiences | Avoid rebuilding |
| R5 | Add a **Measurement** step (events, feedback) before Phase 4, with a privacy-page change | Phase 8 has nothing to learn from |
| R6 | Add a cross-phase **Data maintenance** routine | Rates and permissions expire |
| R7 | Add an **admin and back-office** requirement to Phase 6 | Manual workflow needs a tool |
| R8 | Add a **legal and compliance gate** before Phase 6 | Payments and personal data |
| R9 | Merge Phase 9 enquiry and booking management into the Phase 6 design | One record, two views |
| R10 | Mark shared journeys in Phase 7 as partly shipped | Avoid duplicate work |
| R11 | Decide whether month-by-month suitability moves ahead of Phase 4 | Date-dependent sequencing |

No other phase needs a change now. Phases 8, 9 and 10 are far enough out that detail would be guesswork.

---

## 6. Prioritised Phase 3 plan (proposed, not approved)

Assumes R2 and R3. Each milestone is separate, reviewed and merged on its own. None changes a locked engine, and none runs without approval.

**Required for the phase**

| # | Milestone | Complexity | Acceptance criteria |
|---|---|---|---|
| M0 | Decisions: label reconciliation (R1), what the Experiences Knowledge Base contains, destination definition and vocabulary | Small | Muchiri's written answers recorded in the repo. A governance note for the new vocabulary, like the lodge one |
| M1 | **3A Experience schema.** An experience record (name, type, duration, season notes, access, provenance and status), linked to lodges and later to destinations. Additive migration, SQL written by hand and run by Muchiri | Medium | Migration applied and marked resolved. `prisma validate` passes. Existing queries and all 26 gate steps unchanged |
| M2 | **3A Experience seed.** The first experiences, taken from facts already in the lodge files. No invented facts: anything unknown is marked `REQUIRES_VERIFICATION` | Medium | Every record has a source and a status. A read-only audit lists records with no source. Zero unflagged unknowns |
| M3 | **3B Destination schema.** Destination records (parks, reserves, conservancies, lakes, towns, gateways) and a lodge-to-destination link. Additive | Medium | Migration applied. Lodges untouched. A vocabulary check in the gate |
| M4 | **3B Destination seed and link.** Destinations map to the existing 15 zones. Every lodge links to one primary destination | Medium | All 70 lodges linked. 0 lodges without a destination. 2 unplaced lodges reported by name, not hidden |
| M5 | **3B Travel relationships.** Destination-to-destination travel time **copied from the existing matrix**, not re-estimated | Small | A parity test shows all 105 pairs equal to the matrix in `regionTravel.ts` |
| M6 | **3B Access and operating information** with a status on every fact (verified, provisional, unverified) | Medium | No traveller-visible fact without `verified`. A freshness date on each |
| M7 | **3C Weather module, server only.** Current conditions and a short daily forecast: temperature, rain chance and amount, wind, forecast time, source name. A cache with an expiry, a clear failure fallback, and a clear label separating "forecast" from "verified operating information" | Medium to large | Tests run against saved sample responses. A failed provider call never breaks a page. Source shown. Cache age visible in the data |
| M8 | **3C Activity suitability.** Rule-based labels, such as "rain likely, consider an indoor option", for experiences from M2 | Small to medium | Rules written down and tested. Labelled as forecast guidance, never a promise |

**Optional**
- A read-only destination page for travellers.
- A cost and usage counter for the weather provider.

**Deferred**
- Month-by-month climate (Phase 5).
- Using destinations in route scoring (Phase 4, needs an engine exception).
- Partner-supplied destination data (Phase 9).

**Dependencies:** M0 first. M1 before M2. M3 before M4, M4 before M5 and M6. M7 needs a provider choice. M8 needs M2 and M7.

**External services:** one weather provider. **Not chosen.** Licence terms for commercial use, free limits and attribution rules must be read and recorded before choosing. They are [unverified] here.

**Operating cost and upkeep:** the provider (possibly free at launch scale, not confirmed), and a routine to re-check access and operating facts.

**Risks**
- Provider terms or cost change. Mitigation: keep the module behind a small interface so the provider can be swapped.
- Inventing facts to fill records. Mitigation: `REQUIRES_VERIFICATION` and the audit in M2.
- Scope growth into Phases 4 and 5. Mitigation: the deferred list above.

**Unresolved decisions (Muchiri):** the questions in M0, the provider, and whether weather should be date-aware (needs the travel date from section 5, point 11).

**Definition of done for Phase 3:** all required milestones merged, the gate and GitHub checks green, every record carrying a source and status, no engine files changed without an approved exception, and this document updated with what was actually built.

---

## 7. What happens next

1. Muchiri reviews sections 1, 2b and 5, and answers the questions marked "for Muchiri".
2. On approval, the central roadmap is written at `docs/roadmap/ROADMAP.md` with the full per-phase fields (purpose, scope, exclusions, dependencies, schema, services, complexity, cost, acceptance, tests, risks, definition of done) for Phase 3 first. Later phases stay at summary level until their turn.
3. Phase 3 starts only when Muchiri approves M0.

# 3A Experiences: vocabulary proposal (M0)

Status: **proposal for Muchiri's approval. No data, no schema, no code yet.**
Written 2026-12-27. Facts below are from the repo ([repo]) or are my proposals ([proposal]).

## What the lodge files hold today [repo]
- There is **no structured activities field** in the 70 lodge files. Experiences appear only inside prose (overviews, signals, limitations) and inside the pasted source documents (`rawSourceJson`).
- Raw text mentions across `data/knowledge-base` (these include the pasted source text, so they overstate real offerings and are only a guide to which words occur): game drive 88, horse 30, helicopter 25, dhow 21, rhino tracking 20, fishing 18, night drive 17, walking safari 14, sundowner 9, diving 9, camel 8, boat safari 8, kayak 4, cycling 4, snorkel 2, bush breakfast 2, quad 1, nature walk 1, bush dinner 1, bird walk 1.
- I found **no mention** of hot-air balloon flights or village/cultural visits using the plain wording I searched. They are not in the list below until a lodge source says so. (A different phrase may exist; the import step will look again.)
- The 206 `pairedEntity` entries are free text and mix places, lodges and sanctuaries. They are destinations, not experiences, and belong to 3B.

## Rule
The vocabulary grows only when a lodge source mentions the experience. No experience is added because it is "typical for Kenya".

## Proposed experience types [proposal]
| Code | Plain name | Seen in lodge text |
|---|---|---|
| `game_drive` | Game drive | yes |
| `night_drive` | Night drive | yes |
| `walking_safari` | Guided walk (walking safari, nature walk, bird walk) | yes |
| `boat_safari` | Boat safari | yes |
| `horse_riding` | Horse riding | yes |
| `camel_ride` | Camel ride or camel trek | yes |
| `cycling` | Cycling | yes |
| `scenic_flight` | Helicopter or scenic flight | yes |
| `rhino_tracking` | Rhino tracking or sanctuary visit | yes |
| `water_sport` | Dhow trip, snorkel, dive, kayak | yes |
| `fishing` | Fishing | yes |
| `bush_meal` | Bush breakfast, bush dinner, sundowner | yes |
| `quad_biking` | Quad biking | once |
| `spa_wellness` | Spa and wellness | words too common to count; needs a manual look |
| `balloon_flight` | Hot-air balloon flight | approved 2026-12-27 |
| `cultural_visit` | Village, manyatta or community visit | approved 2026-12-27 |
| `lodge_wildlife_viewing` | Waterhole, salt lick or hide viewed from the lodge | approved 2026-12-27 |
| `conservation_talk` | Talk at a research station or conservation programme | approved 2026-12-27 |
| `conservation_experience` | Anti-poaching, research or rhino-project visit | approved 2026-12-27 |
| `sleep_out` | Fly camping, star bed or tree-house night | approved 2026-12-27 |
| `park_excursion` | Trip to a park attraction near the lodge (for example Mzima Springs) | approved 2026-12-27 |
| `zip_line` | Zip-lining | approved 2026-12-27 |
| `farm_visit` | Farm, dairy or flower farm visit, including cow milking | approved 2026-12-27 |
| `yoga` | Yoga sessions | approved 2026-12-27 |

Merge, rename or drop any. Kenya-wide experiences you know of that no lodge file mentions can be added later, with a source.

## Proposed record (for a later migration, not now) [proposal]
**Experience type** (one row per code above): code, plain name, short description, `weather_sensitive` (unknown by default, `REQUIRES_VERIFICATION`), status.

**Lodge offering** (one row per lodge and type): lodge id, type, how it is offered (included, extra cost, seasonal, on request, unknown), notes in the lodge's own words, `source` (which lodge file and field), `status` (`verified`, `provisional`, `unverified`), last checked date.

Not in 3A: prices, availability, booking, scoring changes, and "nearby" experiences (those need 3B coordinates and destinations).

## How the first records are made [proposal]
1. I read the 70 lodge files and write a **candidate list** as a CSV (`lodge, type, source text`). Nothing touches the database.
2. You review it. Anything unclear stays `REQUIRES_VERIFICATION`.
3. Only then a hand-written migration, an import script and an audit script, as for lodges.

## Decisions I need from you
1. **Types:** approve, change or trim the table.
2. **Detail level:** one row per lodge and type (recommended; simple and honest), or a named programme per lodge ("Mara Plains guided walk")? The second is richer but needs more sourcing.
3. **Candidate list:** go ahead with step 1 (a CSV only)?

## Rate basis [approved 2026-12-27]
`rate_basis` (free text, per lodge offering) says which published rate the "included" or "extra cost" label applies to, for example "Full Board Game Package". Blank means one basis for the lodge or not yet known. Staging files from Samburu onward carry the column; earlier regions are backfilled after PR #20 merges.

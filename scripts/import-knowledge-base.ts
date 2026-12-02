// scripts/import-knowledge-base.ts
//   npx tsx scripts/import-knowledge-base.ts --dry-run             validate, show what WOULD change, write NOTHING
//   npx tsx scripts/import-knowledge-base.ts --only=id1,id2        import just these lodges (writes)
//   npx tsx scripts/import-knowledge-base.ts                       import EVERY lodge (writes)
//
// History: the previous version ignored --dry-run, so every "dry run" wrote to the database, and a full
// re-import overwrote normalised budget tiers with the data files' spelling ("Mid-Range", "Ultra-Luxury").
// This version (a) really supports --dry-run, (b) can target single lodges, (c) normalises the budget tier
// spelling, and (d) refuses a lodge whose pace, social dynamic, travel fatigue, journey role or budget tier
// is outside the controlled vocabulary (lib/ontology/vocabulary.ts), so the SME can never silently score it NaN.
import 'dotenv/config';
import { prisma } from '../lib/db/client';
import { knowledgeBaseLodges } from '../data/knowledge-base';
import {
  BUDGET_TIERS, EXPERIENCE_PACES, JOURNEY_ROLES, SOCIAL_DYNAMICS, TRAVEL_FATIGUES, normalizeBudgetTier,
} from '../lib/ontology/vocabulary';

type KbLodge = (typeof knowledgeBaseLodges)[number];

class ImportValidationError extends Error {}

// ---- arguments (unknown flags stop the run: a typo must never turn a dry run into a live import)
const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');
const onlyArg = args.find((a) => a.startsWith('--only='));
const ONLY = onlyArg ? onlyArg.slice('--only='.length).split(',').map((s) => s.trim()).filter(Boolean) : null;
const unknownFlags = args.filter((a) => a !== '--dry-run' && !a.startsWith('--only='));
if (unknownFlags.length) {
  console.error(`Unknown argument(s): ${unknownFlags.join(' ')}\nSupported: --dry-run, --only=id1,id2`);
  process.exit(1);
}

// ---- validation
const DNA_VOCAB: Array<[field: string, allowed: readonly string[]]> = [
  ['experiencePace', EXPERIENCE_PACES],
  ['socialDynamic', SOCIAL_DYNAMICS],
  ['travelFatigue', TRAVEL_FATIGUES],
  ['journeyRole', JOURNEY_ROLES],
];

function validateLodge(lodge: KbLodge): { budgetTier: string; notes: string[] } {
  const notes: string[] = [];

  const rawTier = lodge.budgetTier;
  const budgetTier = normalizeBudgetTier(rawTier);
  if (budgetTier === null) {
    throw new ImportValidationError(
      `budgetTier "${String(rawTier)}" is not a known tier (${BUDGET_TIERS.join(', ')}). "Budget" is retired: use "Value".`
    );
  }
  if (budgetTier !== (rawTier as string)) notes.push(`budgetTier "${String(rawTier)}" normalised to "${budgetTier}"`);

  const dna = lodge.experienceDna as unknown as Record<string, unknown>;
  for (const [field, allowed] of DNA_VOCAB) {
    if (!(field in dna)) {
      notes.push(`experienceDna.${field} is not in the data file (not checked)`);
      continue;
    }
    const value = dna[field];
    if (typeof value !== 'string' || !allowed.includes(value)) {
      throw new ImportValidationError(`experienceDna.${field} "${String(value)}" is not one of: ${allowed.join(', ')}`);
    }
  }
  return { budgetTier, notes };
}

/** Dry run: compare the file with what the database holds, for the fields the engines depend on. */
async function describeChanges(lodge: KbLodge, budgetTier: string): Promise<string[]> {
  const existing = await prisma.lodge.findUnique({ where: { id: lodge.id }, include: { experienceDna: true } });
  if (!existing) return ['NEW lodge (not in the database yet)'];

  const changes: string[] = [];
  if (existing.budgetTier !== budgetTier) changes.push(`budgetTier: "${existing.budgetTier}" -> "${budgetTier}"`);

  const fileDna = lodge.experienceDna as unknown as Record<string, unknown>;
  const dbDna = (existing.experienceDna ?? {}) as unknown as Record<string, unknown>;
  for (const [field] of DNA_VOCAB) {
    if (field in fileDna && String(dbDna[field]) !== String(fileDna[field])) {
      changes.push(`${field}: "${String(dbDna[field])}" -> "${String(fileDna[field])}"`);
    }
  }
  return changes;
}

// ---- live import (unchanged apart from the validated budgetTier)
async function importLodge(lodge: KbLodge, budgetTier: string) {
  const baseFields = {
    name: lodge.name, country: lodge.country, region: lodge.region, subRegion: lodge.subRegion,
    ecosystem: lodge.ecosystem, locationDetail: lodge.locationDetail, nearestGate: lodge.nearestGate,
    nearestAirstrips: lodge.nearestAirstrips, accessibilityNotes: lodge.accessibilityNotes,
    priceRangeMinUsd: lodge.priceRangeMinUsd, priceRangeMaxUsd: lodge.priceRangeMaxUsd,
    rawMarketTier: lodge.rawMarketTier, swafarisExperienceTier: lodge.swafarisExperienceTier,
    budgetTier, experienceIdentity: lodge.experienceIdentity,
    pairsWellWith: lodge.pairsWellWith, rawSourceJson: lodge.rawSourceJson,
  };

  const narrativeInput = {
    ...lodge.narrative,
    journeyPositionNote: 'journeyPositionNote' in lodge.narrative ? lodge.narrative.journeyPositionNote : '',
  };

  await prisma.$transaction(async (tx) => {
    await tx.lodge.upsert({
      where: { id: lodge.id },
      create: {
        id: lodge.id, ...baseFields,
        experienceDna: { create: lodge.experienceDna },
        operationalIntelligence: { create: lodge.operationalIntelligence },
        journeyIntelligence: { create: lodge.journeyIntelligence },
        narrative: { create: narrativeInput },
        recommendationNotes: { create: lodge.recommendationNotes },
        dataQuality: { create: lodge.dataQuality },
      },
      update: {
        ...baseFields,
        experienceDna: { upsert: { create: lodge.experienceDna, update: lodge.experienceDna } },
        operationalIntelligence: { upsert: { create: lodge.operationalIntelligence, update: lodge.operationalIntelligence } },
        journeyIntelligence: { upsert: { create: lodge.journeyIntelligence, update: lodge.journeyIntelligence } },
        narrative: { upsert: { create: narrativeInput, update: narrativeInput } },
        recommendationNotes: { upsert: { create: lodge.recommendationNotes, update: lodge.recommendationNotes } },
        dataQuality: { upsert: { create: lodge.dataQuality, update: lodge.dataQuality } },
      },
    });

    await tx.lodgeTravelerMatch.deleteMany({ where: { lodgeId: lodge.id } });
    await tx.lodgeTravelerMatch.createMany({ data: lodge.travelerMatches.map((m) => ({ ...m, lodgeId: lodge.id })) });
    await tx.lodgePairing.deleteMany({ where: { lodgeId: lodge.id } });
    await tx.lodgePairing.createMany({ data: lodge.pairings.map((p) => ({ ...p, lodgeId: lodge.id })) });
  }, { timeout: 20000, maxWait: 10000 });
}

async function main() {
  let lodges = knowledgeBaseLodges;
  if (ONLY) {
    const missing = ONLY.filter((id) => !lodges.some((l) => l.id === id));
    if (missing.length) throw new Error(`--only: no lodge in the data files with id ${missing.join(', ')}`);
    lodges = lodges.filter((l) => ONLY.includes(l.id));
  }

  console.log(
    DRY_RUN
      ? `DRY RUN: validating ${lodges.length} lodge(s). Nothing will be written. (Only budgetTier, pace, social dynamic, travel fatigue and journey role are compared with the database.)\n`
      : `LIVE IMPORT: writing ${lodges.length} lodge(s) to the database.\n`
  );

  const results: { id: string; status: string; error?: string }[] = [];

  for (const lodge of lodges) {
    try {
      const { budgetTier, notes } = validateLodge(lodge);
      for (const note of notes) console.log(`  note ${lodge.id}: ${note}`);

      if (DRY_RUN) {
        const changes = await describeChanges(lodge, budgetTier);
        if (changes.length) {
          console.log(`~ ${lodge.id}`);
          changes.forEach((c) => console.log(`    ${c}`));
        }
        results.push({ id: lodge.id, status: changes.length ? 'would-change' : 'unchanged' });
      } else {
        await importLodge(lodge, budgetTier);
        results.push({ id: lodge.id, status: 'ok' });
        console.log(`✔ ${lodge.id}`);
      }
    } catch (error) {
      const invalid = error instanceof ImportValidationError;
      results.push({ id: lodge.id, status: invalid ? 'invalid' : 'failed', error: String(error) });
      console.error(`✘ ${lodge.id}: ${String(error)}`);
      // Deliberately continue to the next lodge rather than aborting the
      // whole batch — one bad record shouldn't block everyone else's import.
    }
  }

  console.log(`\n--- ${DRY_RUN ? 'Dry-run' : 'Import'} summary ---`);
  console.table(results.map((r) => ({ id: r.id, status: r.status })));
  const counts = results.reduce<Record<string, number>>((acc, r) => { acc[r.status] = (acc[r.status] ?? 0) + 1; return acc; }, {});
  console.log(counts);
  const bad = results.filter((r) => r.status === 'failed' || r.status === 'invalid');
  if (bad.length) {
    console.log(`\n${bad.length} lodge(s) did not pass — see errors above.`);
    process.exitCode = 1;
  }
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(async () => { await prisma.$disconnect(); });
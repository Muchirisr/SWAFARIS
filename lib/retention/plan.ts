// lib/retention/plan.ts
// Pure helpers for the data-retention purge. No database access here.
// Rules come from the privacy page ("How long we keep it"):
//   - Journeys and answers that never led to an enquiry: 12 months.
//   - Enquiries: while in touch, and 12 months after the last contact.
// The database stores no "last contact" date, so leads are only ever purged
// when the founder turns that on after reviewing them.

export const RETENTION_MONTHS = 12;

/** The moment 12 (or more) months before `now`. Anything created before it is past retention. */
export function cutoffDate(now: Date, months: number = RETENTION_MONTHS): Date {
  if (!Number.isInteger(months) || months < RETENTION_MONTHS) {
    throw new Error(`Retention cannot be shorter than ${RETENTION_MONTHS} months (got ${months}).`);
  }
  const d = new Date(now.getTime());
  d.setUTCMonth(d.getUTCMonth() - months);
  return d;
}

/** A session that never led to an enquiry: it has no blueprint, or its blueprint has no lead. */
const NO_ENQUIRY_SQL = `NOT EXISTS (
    SELECT 1 FROM journey_blueprints b
    JOIN leads l ON l.blueprint_id = b.id
    WHERE b.session_id = s.id
  )`;

/**
 * The SQL for Muchiri to read and run in the Supabase SQL Editor. It is never run by code.
 * Journeys, profiles, chapters and cards go with their session (ON DELETE CASCADE).
 * Leads are included only when `includeLeads` is true.
 */
export function buildPurgeSql(cutoff: Date, includeLeads: boolean): string {
  const iso = cutoff.toISOString();
  const lines: string[] = [];
  lines.push(`-- Swafaris data-retention purge. Cutoff: ${iso}`);
  lines.push(`-- Read it, then paste it into the Supabase SQL Editor. It runs as one transaction.`);
  lines.push(`BEGIN;`);
  lines.push(``);
  lines.push(`-- 1. Journeys and answers that never led to an enquiry, older than the cutoff.`);
  lines.push(`DELETE FROM onboarding_sessions s`);
  lines.push(`WHERE s.created_at < '${iso}'`);
  lines.push(`  AND ${NO_ENQUIRY_SQL};`);
  lines.push(``);
  lines.push(`-- 2. Travelers older than the cutoff who now have no sessions left.`);
  lines.push(`DELETE FROM travelers t`);
  lines.push(`WHERE t.created_at < '${iso}'`);
  lines.push(`  AND NOT EXISTS (SELECT 1 FROM onboarding_sessions s WHERE s.traveler_id = t.id);`);
  lines.push(``);
  if (includeLeads) {
    lines.push(`-- 3. Enquiries older than the cutoff. The database has no "last contact" date, so this`);
    lines.push(`--    uses the date the enquiry arrived. Only run it after reviewing the dry-run list.`);
    lines.push(`DELETE FROM leads WHERE created_at < '${iso}';`);
  } else {
    lines.push(`-- 3. Enquiries are NOT included in this file (no "last contact" date is stored).`);
    lines.push(`--    Run the script again with --include-leads after you have reviewed them.`);
  }
  lines.push(``);
  lines.push(`COMMIT;`);
  lines.push(``);
  return lines.join("\n");
}

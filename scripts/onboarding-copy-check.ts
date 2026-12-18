// scripts/onboarding-copy-check.ts
// Read-only. Checks that the approved copy is complete and safe: every card that needs a hint or echo line has one,
// chapters and lead-ins exist, lengths stay short, and no forbidden wording slipped in.
//   npx tsx scripts/onboarding-copy-check.ts
import { ONBOARDING_SCREENS } from "@/data/onboardingScreens";

const HINT_SCREENS = new Set(["travelIntention", "transformationGoal"]);
const ECHO_SCREENS = new Set(["arriving", "days", "movesYou"]);
const FORBIDDEN = /\b(guarantee[sd]?|sure to see|you will see|you'll see|score|scores|database|archetype|ontology|algorithm|cure|heal|treatment)\b/i;

// Digits are allowed only in the labels of the budget cards (approved price ranges); everywhere else they still fail.
const BUDGET_LABELS = new Set(
  ONBOARDING_SCREENS.flatMap((s) =>
    s.groups.flatMap((g) => g.options.filter((o) => "budgetTier" in o.sets).map((o) => o.label)),
  ),
);

let problems = 0;
const fail = (msg: string) => { problems++; console.log(`FAIL  ${msg}`); };
const strings: [string, string][] = [];
const add = (where: string, text?: string) => { if (text) strings.push([where, text]); };

ONBOARDING_SCREENS.forEach((screen, i) => {
  add(`${screen.id} chapter`, screen.chapter);
  add(`${screen.id} intro`, screen.intro);
  add(`${screen.id} lead`, screen.lead);
  add(`${screen.id} prompt`, screen.prompt);
  add(`${screen.id} closing`, screen.closing);
  add(`${screen.id} note`, screen.noteLabel);
  if (!screen.chapter) fail(`${screen.id}: missing chapter`);
  if (i > 0 && !screen.lead) fail(`${screen.id}: missing lead-in`);
  for (const group of screen.groups) {
    add(`${screen.id} group title`, group.title);
    for (const option of group.options) {
      add(`${screen.id} "${option.label}" label`, option.label);
      add(`${screen.id} "${option.label}" hint`, option.hint);
      add(`${screen.id} "${option.label}" echo`, option.echo);
      if (HINT_SCREENS.has(screen.id) && !option.hint) fail(`${screen.id}: "${option.label}" has no hint line`);
      if (ECHO_SCREENS.has(screen.id) && !option.echo) fail(`${screen.id}: "${option.label}" has no echo line`);
      if (option.hint && option.hint.length > 60) fail(`${screen.id}: hint too long (${option.hint.length}): "${option.hint}"`);
      if (option.echo && option.echo.length > 80) fail(`${screen.id}: echo too long (${option.echo.length}): "${option.echo}"`);
    }
  }
});

const chapters = ONBOARDING_SCREENS.map((s) => s.chapter);
if (new Set(chapters).size !== chapters.length) fail("chapter names must be unique");
for (const [where, text] of strings) {
  if (FORBIDDEN.test(text)) fail(`${where}: forbidden wording in "${text}"`);
    if (/[0-9]/.test(text) && !/^(3-5|6-8|9-12|13\+) Days$/.test(text) && !BUDGET_LABELS.has(text)) fail(`${where}: contains a digit ("${text}"); no figures in this copy`);
}

console.log(`${ONBOARDING_SCREENS.length} screens, ${strings.length} pieces of copy checked`);
console.log(problems ? `\n${problems} problem(s) found` : "ALL CHECKS PASSED");
process.exitCode = problems ? 1 : 0;
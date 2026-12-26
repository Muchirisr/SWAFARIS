# scripts/predeploy-gate.ps1
# Runs every pre-deploy check in order and stops at the first failure.
#   powershell -ExecutionPolicy Bypass -File scripts/predeploy-gate.ps1
$ErrorActionPreference = "Continue"
$env:NARRATIVE_ENABLED = "false"   # the gate is about the flag-off path, whatever .env says

$steps = @(
    @{ n = "typecheck";                 c = "npx tsc --noEmit" },
  @{ n = "prisma schema validate";    c = "npx prisma validate" },
  @{ n = "sme vocabulary audit";      c = "npx tsx scripts/sme-vocabulary-audit.ts" },
  @{ n = "jse rules check";           c = "npx tsx scripts/jse-rules-check.ts" },
  @{ n = "identity golden test";      c = "npx tsx scripts/identity-golden-test.ts" },
  @{ n = "traveler safe text";        c = "npx tsx scripts/traveler-safe-text-test.ts" },
  @{ n = "traveler safe text (audience)"; c = "npx tsx scripts/traveler-safe-text-audience-test.ts" },
  @{ n = "intrigue line";             c = "npx tsx scripts/intrigue-line-test.ts" },
  @{ n = "intrigue line audit";       c = "npx tsx scripts/intrigue-line-audit.ts" },
  @{ n = "role sentence";             c = "npx tsx scripts/role-sentence-test.ts" },
  @{ n = "journey prose";             c = "npx tsx scripts/journey-prose-test.ts" },
  @{ n = "portrait cycle";            c = "npx tsx scripts/portrait-cycle-test.ts" },
  @{ n = "narrative validator";       c = "npx tsx scripts/narrative-validator-test.ts" },
  @{ n = "narrative rules";           c = "npx tsx scripts/narrative-rules-test.ts" },
  @{ n = "narrative generate";        c = "npx tsx scripts/narrative-generate-test.ts" },
  @{ n = "narrative stream";          c = "npx tsx scripts/narrative-stream-test.ts" },
  @{ n = "narrative diagnostics";     c = "npx tsx scripts/narrative-diagnostics-test.ts" },
  @{ n = "narrative enrich";          c = "npx tsx scripts/narrative-enrich-test.ts" },
    @{ n = "blueprint parity";          c = "npx tsx scripts/blueprint-parity-check.ts" },
  @{ n = "onboarding screens";        c = "npx tsx scripts/onboarding-screens-check.ts" },
  @{ n = "onboarding copy";           c = "npx tsx scripts/onboarding-copy-check.ts" },
    @{ n = "budget bands";              c = "npx tsx scripts/budget-bands-check.ts" },
      @{ n = "path pacing";               c = "npx tsx scripts/path-pacing-check.ts" },
      @{ n = "card prices";               c = "npx tsx scripts/card-price-check.ts" },
      @{ n = "retention purge";            c = "npx tsx scripts/retention-purge-check.ts" },
      @{ n = "weather module";             c = "npx tsx scripts/weather-check.ts" },
  @{ n = "production build";          c = "npx next build" }
)

foreach ($s in $steps) {
  Write-Host ""
  Write-Host "=== $($s.n) ===" -ForegroundColor Cyan
  Invoke-Expression $s.c
  if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "GATE FAILED at: $($s.n)" -ForegroundColor Red
    exit 1
  }
}

Write-Host ""
Write-Host "GATE PASSED: $($steps.Count) steps" -ForegroundColor Green
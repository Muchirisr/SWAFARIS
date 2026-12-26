@AGENTS.md

# Standing rules for Claude working in this repo

Swafaris is a Kenya safari planning site. The founder and sole operator is Muchiri. These rules apply to every session.

## Git
- Never push to `main`. `main` is protected. Work goes on a branch named `feat/<name>`, `fix/<name>`, `data/<name>` or `chore/<name>`, then a pull request that Muchiri merges on GitHub.
- One logical change per commit. Add files by explicit path. Never `git add -A` or `git add .`.
- Use `git --no-pager` for diffs and logs. Interactive git flags are not supported.
- Run the gate before any push: `powershell -ExecutionPolicy Bypass -File scripts/predeploy-gate.ps1`. A failed gate blocks the push. If the gate cannot run in the environment, say so in the pull request.
- Every pull request says, in plain words: what changed, which checks passed, and what could not be verified.

## Judgment calls
- Stop and ask at every judgment call. Never invent missing data or schema. Mark unknowns `REQUIRES_VERIFICATION`.
- The five engines (STM, EDF, SME, JSE, SRE) are locked. Do not edit them without Muchiri's explicit approval as a named exception. This includes `lib/edf/lodgeQueries.ts` and `lib/sre/buildBlueprint.ts`.
- Explain the objective before the code. Give exact file paths and commands.

## Database
- Never run SQL against the database, `prisma migrate dev` or `prisma migrate reset`. Never edit the `_prisma_migrations` table.
- Migrations are written by hand as SQL. Muchiri runs them in the Supabase SQL Editor, then `npx prisma migrate resolve --applied <folder>`.
- Prisma is pinned at 6.19.3. Never upgrade to v7.
- Add database columns before deploying code that reads them. The generated client lists every column in its queries.
- SQL uses snake_case names, except the legacy columns `"priceRangeMinUsd"` and `"priceRangeMaxUsd"`, which are camelCase and must be quoted.

## Secrets and files
- Never paste secrets or the `RATE_LIMIT_SALT` value into chat, commits or pull requests.
- Write files as UTF-8 without BOM.

## Pricing rules (approved)
- Rates are non-resident USD, per person sharing, per night. The default published rate is used, and the board basis is shown.
- A price is shown to travellers only when its status is `verified`, the rate is complete and it is not stale (365 days).
- Park fees, transfers and flights are excluded.
- Budget bands are in `config/budgetTiers.ts`.

## Environment limits
- The cloud workspace cannot reach `binaries.prisma.sh`, so `prisma validate`, `prisma generate`, the database steps of the gate and `next build` cannot run there. State this in the pull request instead of claiming those checks passed.

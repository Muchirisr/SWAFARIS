// scripts/portrait-cycle-test.ts
// Tests the portrait cycle logic. Pure: no database, no network.
//   npx tsx scripts/portrait-cycle-test.ts
import { nextVariant, shouldAutoShift, usableVariants } from "@/lib/utils/portraitCycle";
import { getIdentityVariantPaths } from "@/lib/utils/images";

let failures = 0;
const check = (ok: boolean, msg: string) => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${msg}`);
};

check(usableVariants([false, false]).join() === "0,1" && usableVariants([true, false]).join() === "1" && usableVariants([true, true]).length === 0, "usable variants");
check(nextVariant(0, [false, false]) === 1 && nextVariant(1, [false, false]) === 0, "two usable: they alternate");
check(nextVariant(0, [false, true]) === 0 && nextVariant(1, [true, false]) === 1, "one missing: stays on the other");
check(nextVariant(0, [true, true]) === 0, "both missing: nothing changes");
check(shouldAutoShift([false, false], false, false) === true, "auto-shift with two portraits");
check(shouldAutoShift([false, false], true, false) === false, "a manual choice stops it");
check(shouldAutoShift([false, false], false, true) === false, "reduced motion stops it");
check(shouldAutoShift([false, true], false, false) === false, "one portrait: no auto-shift");
check(getIdentityVariantPaths("reclaimer").join("|") === "/images/identities/reclaimer-female.jpg|/images/identities/reclaimer-male.jpg", "file names");

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
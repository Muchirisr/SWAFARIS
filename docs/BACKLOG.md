# Swafaris backlog

Beta launch for paying travellers: about 2027-01-10. Items are in priority order. Each says how we will know it is done.

## Before launch

1. **Test the faster path on a phone.** Branch `feat/faster-path` (tap to skip the processing and reveal waits, enquire link on the blueprint).
   Done when: Muchiri runs the question-to-send path on a phone and reports the times, and the branch is merged.
2. **Check live card prices on a phone.** Use a journey with Soroi or Borana.
   Done when: Muchiri confirms the price block does not make cards too long, or asks for a change.
3. **Stopwatch-driven path fixes.** Time these stages: finish questions, reveal done, blueprint left, timeline left, send.
   Done when: the slowest stage is named from real times and one fix is merged.
4. **Error and not-found pages.**
   Done when: a bad URL and a forced server error both show a Swafaris page with a way back, on desktop and phone.
5. **Share previews (OG images).**
   Done when: a shared journey link shows a title and image in WhatsApp and a link-preview checker.
6. **Data-retention purge script.** Matches the privacy page.
   Done when: a dry run lists what would be deleted and the real run is approved by Muchiri.
7. **Real-phone dry run in the last week before launch.**
   Done when: one full journey and inquiry from a phone works end to end.
8. **Clean-up.** Delete test lead row `ea5d48d5-169c-4bab-8601-9a16b22a7a8c`. Check `test-request.json` for secrets, then delete it.
   Done when: both are gone.

## Needs Muchiri

- Buy the domain.
- Lawyer review of `/privacy` and `/terms`.
- Decide on ODPC registration.
- Photo cutoff (about 5 Jan) for nine photos without confirmed permission.
- Add the Hillcourt credit to `data/imageCredits.ts` only after Kevin confirms the wording.
- Upward-reach (+1 tier) decision.

## Lodge rates

- Seven lodges still held back: Alama Camp Mara, Mara Intrepids, Delta Dunes (provisional), Ashnil, Hemingways, Amboseli Sopa, Elmer (provisional).
  Done when: each is verified against its own rate card, or left hidden by decision.
- Delta Dunes is reported closed and not operational (told to Muchiri by its managing group, 2026-12-28). Its knowledge-base file has no operating-status field, so keeping it out of traveller results needs a decision on where to record status.
  Done when: reopening is confirmed, or a status field or removal is approved.
- 37 lodges have no rate row. Add the rate question to the photo-permission emails.
  Done when: the rate sheet has a row for each, or a decision is recorded.

## After beta

- Cookieless timing events. Ask before touching the privacy page.
- Season-aware matching.
- Journey total cost estimate.
- Drop the unused snake_case `price_range_*` columns.

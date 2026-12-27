# Gari | Sala, cantina, lavagna e accessi dello staff

This release includes the dashboard work since PR #4. The public site remains a trial.

- Set a 10-character minimum for staff access. Let the owner promote or revoke verified Google and Facebook accounts with fresh sessions.
- Record visitor, member and phone bookings, check shared contacts and track attendance. Apply one evening service with configurable table units and atomic confirmation checks.
- Add a cellar, automatic and manual pairings, dish history, photo and social drafts, and dated offers.
- Add opt-in dish alerts with a preview queue and tightly restricted test sends. Support Twilio API key credentials and a local WhatsApp cap.
- Separate Home, La lavagna and Chi siamo. Add animated Italian holiday decorations, sourced rating snapshots, optional Google ratings, and taxi estimates.

## Verification

Run `npm test` on Node 24. Local Worker and D1 browser paths cover staff login, a manual booking, a table limit, guest history, adding wine, importing a menu, and publishing an offer. Live provider sign-ins, image recognition, social credentials and WhatsApp delivery still need acceptance testing. Use SETUP.md.

## Rollout

Back up D1. Merge to main and run the existing GitHub workflow. It applies the additive pilot.sql changes and deploys the Worker with DB and AI bindings. Keep ALLOW_SEND disabled outside controlled trials. For rollback disable sending, restore the previous Worker version and retain D1. Older password rules may require a longer STAFF_KEY.

# Gari • Release and handover

**Current release** · [Tavoli, ospiti e pubblicazione](TAVOLI.md)

## 1. Update the working preview first

This release targets neapolitanowl/gari main after PR #7 (dd848f2df1d1). Use Node 24. Keep the old branch intact if your local main has uncommitted work. Save the patch to Downloads. The ZIP is an alternative full tree including dotfiles. Use one method.

~~~sh
git switch main
git pull --ff-only
git switch -c feat/tavoli
git apply --check ~/Downloads/Gari-tavoli.patch
git apply --index ~/Downloads/Gari-tavoli.patch
npm test
git diff --cached --check
git diff --cached --stat
git commit -m "feat: coordinate table availability, guest needs and Gari publishing"
git push -u origin feat/tavoli
gh pr create --base main --title "Gari | Slot availability, allergens, guest checks, and social publishing" --body-file PULL_REQUEST.md
~~~

For the ZIP, copy the contents of gari/ into the clean feature branch, including .github, and replace the two git apply commands with `git add -A`. GitHub CLI is optional. If using a token for git push, it must allow workflow changes. Back up D1 privately before rollout. Keep all exports outside Git.

Merge the PR. The existing [Deploy private Gari pilot](https://github.com/neapolitanowl/gari/actions/workflows/deploy.yml) runs from main manually unless GARI_AUTO_DEPLOY is true. Use Run workflow on the latest main. The current Worker, GARI_D1_ID, CLOUDFLARE_ACCOUNT_ID, and CLOUDFLARE_API_TOKEN still work for this path. Keep GARI_MODE unset on gari-prova. The workflow runs the additive schema in pilot.sql. Keep the current preview DB.

Open [the trial](https://gari-prova.noctuanorma.workers.dev/) in a fresh window. Guests can browse directly. Choose Accedi / Registrati → Area riservata allo staff → nello and your STAFF_KEY. Use fictional bookings. Feedback from Nello goes against this trial. The trial has no live subscriber distribution. Rotate the previously shared Twilio Auth Token, revoke the exposed API key, issue replacements, and review recent Twilio usage before enabling any sends. Keep ALLOW_SEND and ALLOW_LAB off between controlled tests. Follow SETUP.md for the sandbox.

## 2. Prepare the separate restaurant deployment

Use the included manual [Deploy Gari live](https://github.com/neapolitanowl/gari/actions/workflows/live.yml) only when Nello is ready. It runs on main and requires typing `gari-live`. No production deploy runs on merge. Use a fresh D1 database named `gari-live`. Never point the trial and live Workers at each other’s databases.

1. Create the new D1 database in the target Cloudflare account. Create the GitHub environment `gari-live`. Give it secrets `GARI_LIVE_D1_ID`, `LIVE_CLOUDFLARE_ACCOUNT_ID`, and `LIVE_CLOUDFLARE_API_TOKEN`. Use a scoped token for Workers, D1, and the AI binding. Set branch protection, restrict production deploys to main, and enable MFA for account owners.
2. Run the manual workflow once. It creates the Worker, applies migrations and pilot.sql, and initialises live.sql. Initialisation rejects databases containing pilot bookings, users, or sessions. The workflow sets `GARI_MODE=live`. Until you configure the production secrets the Worker deliberately returns 503. A new database has no trial guests, dishes, wines, or availability.
3. Under **Cloudflare → Workers & Pages → gari-live → Settings → Variables and Secrets → Production**, set the following values. Deploy the changes. Do not put secrets in the repo, chat, browser scripts, or the example file.

| Worker value | Set it to |
| --- | --- |
| PUBLIC_URL | Exact HTTPS origin, such as the new Worker’s workers.dev address, without a trailing slash. Only this host serves the live application. |
| PRIVACY_URL | Published HTTPS privacy notice for Gari. Supply a working URL even for controlled live testing. |
| STAFF_KEY | New unique owner password with at least 10 characters. Use a password manager. The fallback username is nello. |
| ABUSE_KEY | Separate random secret of at least 32 characters. Generate privately using `openssl rand -hex 32`. |
| SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, AUTH_METHODS | Optional for website access. Configure the providers you have tested, e.g. `google,facebook,email,phone`. See PROVIDERS.md. |
| STAFF_USER_ID | Optional verified owner’s Supabase user ID. Grant other Google or Facebook users access individually from Ospiti. |
| VISION_API_KEY | Optional. Google Vision provides word confidence for automatic new dishes. Existing matching dishes can use the Workers AI binding. |
| ALLOW_LAB, ALLOW_DISH_TEST, TEST_OPT_IN, ALLOW_SEND, ALLOW_DISH_SEND | Leave unset or NO until the relevant service has passed checks. Live blocks the trial message lab and demo scheduler. |

4. Populate wines, prices, and dishes in the live dashboard. Set a Tuesday–Saturday date in Calendario, enter total tables and seats per table, and save for **Tutte le sere salvo eccezioni**. Set exceptions as required. Until configured, dates are unavailable. Two-hour sittings, 1–8 people, half-hour slots 20.00–22.30, Europe/Rome, up to 90 days ahead. Verify these assumptions with Nello. Only confirmations consume capacity. A group of five needs two four-seat tables. There is no table-by-table plan or Google Calendar synchronisation.
5. For a custom domain later, bind the new host to the same Worker in Cloudflare, change PUBLIC_URL, update the Supabase site and allowed callback `<origin>/auth/callback`, OAuth provider settings as needed, and the Twilio webhook. Existing browser sessions are host-specific. No source edit is needed. For an account transfer, freeze edits, export the live D1 privately, restore it to a separate database, validate counts, update GitHub secrets, redeploy, reconfigure runtime secrets, test, then switch traffic. Keep the existing Supabase project where possible. New provider IDs require account migration and staff reauthorisation. Never copy pilot sessions or guests into the live service.

## 3. Start dish alerts with one consenting tester

The preview uses the existing test allow-list. Live dispatch only targets verified subscribers. A WhatsApp number typed into a reservation is never enough.

- Use a WhatsApp sender enabled for production and an approved Twilio content template with one variable for the dish name and instructions to reply STOP. Configure `TWILIO_ACCOUNT_SID` (AC…), `TWILIO_AUTH_TOKEN` for webhook signatures, `WHATSAPP_FROM` in +E.164 format without the WhatsApp prefix, and `DISH_TEMPLATE` (HX…). For REST authentication you may also supply a matching `TWILIO_API_KEY_SID` (SK…) and `TWILIO_API_KEY_SECRET`. Use new credentials only.
- In Twilio set the inbound webhook for this sender to POST `<PUBLIC_URL>/hooks/whatsapp` with standard form encoding, no query parameters, redirects, or extra slash. Preserve any existing inbound support routing before changing a sender. This handler records signed opt-outs and returns empty TwiML. It is not a conversational inbox and does not process delivery callbacks. STOP remains suppressed across profiles. Re-enrolment after STOP requires manual review.
- Enable Supabase phone OTP. In a private test with no other subscribers, set WA_LIMIT=1, ALLOW_SEND=YES, and ALLOW_DISH_SEND=YES. Sign in with the tester’s verified phone. Archive a dish, select it in **Avvisami quando ritorna**, tick WhatsApp, and save. Restore the dish. Verify receipt on the actual handset and in Twilio. Saving again must not repeat the alert. Test STOP and unchecking separately. Confirm an unverified account receives nothing. Keep both send switches off if any check fails.
- The cap counts attempts in this D1 database for the life of the counter, shared across WhatsApp sends. Raise WA_LIMIT deliberately up to 100 after checking actual Twilio balance and pricing. It never resets automatically. This limit is independent of provider charges. A sender, approved templates, and SMS OTP may cost money.
- The Worker claims up to ten alerts on publication and checks for remaining jobs every five minutes. A return is an inactive → active change, including photo imports. It checks the current menu, cycle, verified phone, consent, subscription, block list, and prior phone claims. Alerts older than 24 hours are ignored. Ambiguous attempts are held for a Twilio log check. Queued means provider acceptance only. See [SERATE.md](SERATE.md) for event campaigns. Celebration messages remain test features.

## 4. Privacy and acceptance

- The staff dashboard compares contacts and past attendance. A three-name cluster from one network in 24 hours triggers a manual review. The app stores a keyed IP-derived value and a browser/OS family for matching. The response excludes the key and network digest. Staff see the web booking IP and approximate city for 24 hours when available. Raw user agents and complete referring URLs are excluded. Cloud providers may have separate logs. The hourly cleanup removes expired signals. There is no automatic rejection.
- Optional analytics use a random in-memory ID per load. Time measures page visibility, not attention. The report covers 1, 7, or 30 days with location, source, device, language, and entry breakdowns. Opting out stops collection. Submitting a web booking automatically provides broad context for the 24-hour duplicate check. The booking form explains it separately. Traffic records expire after 30 days with scheduled cleanup. Booking history, volunteered contacts, the older optional booking fields, alert suppression, and account data need a documented retention and deletion process. No historical backfill.
- Before opening to diners, validate the notice, permissions for photos and reviews, data retention and deletion, staff access, signed opt-outs, and provider terms. Test a real device for each enabled login, verify the callback, close and reopen a date, run simultaneous booking confirmations at the capacity boundary, and check a restored backup. Test a real chalkboard photo with auto-publish off first. Only enable it once the results match the handwriting. Confirm that all required restaurant information is correct.
- For incidents, turn off ALLOW_EVENT_SEND, ALLOW_DISH_SEND, and ALLOW_SEND first. Stop accepting new requests by taking the live Worker out of service if necessary. Roll back to a known-good live Worker version and preserve the live D1. Never point diners to the trial as a fallback for real bookings.

# Gari | Events and the new staff pages

**Current release** · [Tavoli, ospiti e pubblicazione](TAVOLI.md)

## Try the update on gari-prova

Use a clean checkout of [neapolitanowl/gari](https://github.com/neapolitanowl/gari) on main after PR #8 and Node.js 24. Back up the D1 database privately first. From the repository root, with the patch in Downloads, run

~~~sh
git switch main
git pull --ff-only
git switch -c fix/giornale
git apply --check ~/Downloads/Gari-giornale.patch
git apply --index ~/Downloads/Gari-giornale.patch
git diff --cached --check
npm test
~~~

After a successful test run, review the staged files and push

~~~sh
git diff --cached --stat
git commit -m "fix: restore calendar choices, stabilise press updates and open dish alerts directly"
git push -u origin fix/giornale
gh pr create --base main --title "Gari | Calendar controls, press refresh, Chi siamo, dish alerts and Node 24" --body-file PULL_REQUEST.md
~~~

GitHub CLI is optional. You can paste PULL_REQUEST.md in GitHub. For the full ZIP, copy the contents of gari/ including hidden files into the clean feature branch and replace both git apply commands with `git add -A`. Use one method only.

After merging, open [Deploy private Gari pilot](https://github.com/neapolitanowl/gari/actions/workflows/deploy.yml) and run it on the latest main unless automatic deployment has already succeeded. It applies pilot.sql before deploying. This release adds opt11, sends11, requests11, and event_source11. Existing booking records stay intact. No new GitHub secret is required for the pilot.

Check [the trial](https://gari-prova.noctuanorma.workers.dev/) in a private window. Use fictional contacts. Keep live sends disabled. Production is separate. See GO-LIVE.md for the gari-live GitHub environment including GARI_LIVE_D1_ID, LIVE_CLOUDFLARE_ACCOUNT_ID, and LIVE_CLOUDFLARE_API_TOKEN. Never reuse the trial database for live bookings.

## Five-minute check with Nello

1. Open **Foto della lavagna**. Untick **Pubblica subito i piatti riconosciuti** for the first test. Take a straight, well-lit photo with one dish and price per line. Correct the draft and publish. Existing dishes absent from the picture stay active until removed individually.
2. In **Offerte ed eventi**, pick a future open evening. Enter a title, notes, and price. Choose saved dishes or upload the handwritten menu. Mark the set price on a separate line, e.g. “Totale € 45”. Review and publish. Event menus stay separate from the daily menu. Up to 15 current events with 35 items each are supported.
3. Open the homepage in a second browser. Follow the announcement to the event page and book the suggested date. Check the event title in **Prenotazioni**. The booking is a request. A standard booking for the same date does not automatically select an event.
4. In **Andamento**, choose the period and tap a bar. Filter the list below or open a guest. In **Ospiti**, try two different names using the same contact. Treat the match as a prompt to check. Never assume a shared Wi-Fi connection proves identity.
5. On the owner account, switch off website bookings in **Servizi**, reload the guest page, check that it offers the phone number, and switch them back on. **Stato del sito** shows saved configuration, not provider uptime. **Chiusure** and **Recensioni e articoli** have their own pages. Hiding imported social content does not disconnect the provider or stop background refreshes.

## Photo reading with minimal cost

The existing AI binding runs [Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/) when VISION_API_KEY is unset. The free allowance is 10,000 Neurons per day shared across the account. Image costs vary. Stay on Free for a hard limit. Manual entry is available if the service is unavailable. Send only menu photos without people or private notes. Test the actual handwriting on Cloudflare.

Only recognised dishes with matching prices can publish directly with the default model. Uncertain readings and price changes need review. Optional Google Vision can also accept new rows with high word confidence. Event photos always populate an editable draft. Publishing the event is a separate tap.

## Event WhatsApp setup for production only

- Rotate any Twilio credentials previously shared. Keep secrets in the Worker. Configure a production WhatsApp sender, Supabase phone verification, and the signed POST webhook at `PUBLIC_URL/hooks/whatsapp` as described in GO-LIVE.md. PUBLIC_URL is the HTTPS origin without a trailing slash.
- Set TWILIO_ACCOUNT_SID (AC), TWILIO_AUTH_TOKEN, WHATSAPP_FROM (international number), and optionally the matching API key SID (SK) and secret for outbound calls. Keep ALLOW_LAB off in production.
- Obtain approval for a WhatsApp marketing template. Set EVENT_TEMPLATE to its HX Content SID. Use three variables in order, title, date (DD/MM/YYYY), and full event URL. Example text follows.

> Uè, hai programmi? Da Gari c’è {{1}} il {{2}}. Menù e prenotazioni su {{3}}. Per non ricevere altri messaggi rispondi STOP.

- Only in a controlled live environment with a single test subscriber, set WA_LIMIT=1 on an unused counter, ALLOW_SEND=YES and ALLOW_EVENT_SEND=YES. Keep ALLOW_DISH_SEND off during the test. Enable **Offerte ed eventi** and **WhatsApp per offerte ed eventi** in Servizi. Sign in with the verified test phone, select **Inviti e offerte WhatsApp**, and publish one new event. Confirm receipt on the handset and inspect Twilio logs. Editing that event must not send again. Check STOP and withdrawal. Disable the flags after the test.
- A new verified subscription is required. This avoids importing the trial audience or ambiguous old preferences. New events queue once per subscribed number at first publication. No retrospective blasts. Turning off promotions or hiding events pauses unsent items permanently. The Worker checks up to eight recipients per pass and resumes every five minutes. Attempts expire after 24 hours. A provider submission is not a delivery receipt. Check uncertain sends in Twilio before taking further action.
- WA_LIMIT caps total attempts in this D1 database across WhatsApp features, up to 100. It does not reset monthly or create free credits. Review [Twilio pricing](https://www.twilio.com/en-us/whatsapp/pricing) and remaining balance before raising it.

## Booking checks and data

The form explains automatic duplicate checks without a separate checkbox. Country and region are approximate. Browser and OS families, screen size band, referral category, and a keyed network code are used for up to 24 hours for submitted web requests. Expired signals are excluded from matching and removed by the hourly job. The dashboard also shows the Cloudflare IP and approximate city when available for that period. Full referring URLs are excluded. Separate analytics still require the visitor’s choice.

Shared contacts or a recent network match group profiles for staff, even if names differ. Similar software and screen settings on another network are weaker suggestions. Staff can check individual bookings. Identity, access rights, and consents remain separate. Review the updated purpose, lawful basis, retention, deletion process, and notice with the operator before live use. Include event_source11 in booking erasure, opt11 in subscription removal, and sends11 in the message log retention policy. The application prunes sends11 after 30 days.

For rollback, disable sending first and restore the preceding Worker version. Retain the database and backup. Do not drop tables to roll back the application.

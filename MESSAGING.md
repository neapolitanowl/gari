# Testing the three channels

This page covers the preview. The live Worker supports dish-return alerts with signed STOP. Follow [GO-LIVE.md](GO-LIVE.md) before enabling any real recipients.


Use SETUP.md for the current Cloudflare dashboard instructions. The local command-line sender runs outside D1 and cannot enforce the deployed WhatsApp budget. The returning-dish test is separate from the older sample scheduler.

## Zero-cost checks

Run npm test on Node 24. The test double checks payloads, disabled sending, provider rejection, a staff template, a scheduled family greeting and duplicate prevention. The tests do not prove handset delivery. The separate Gmail self-test used the booking formatter and reached the owner's own inbox. It did not exercise Resend.

## Nello’s test screen

See **[SETUP.md](SETUP.md)** for the Worker sandbox settings. Open **Sala di Nello → Stato del sito → Prova i messaggi**. For WhatsApp and SMS re-enter the international phone number matching TEST_MOBILE. Choose one of 13 fictional examples and a channel. Previewing works without any credentials. For a real test use the Cloudflare setup below with the provider secrets for just that channel, TEST_MOBILE or TEST_EMAIL, ALLOW_LAB=YES and ALLOW_SEND=YES. Leave TEST_OPT_IN off and remove STAFF_TEMPLATE during manual tests so the scheduled and staff routes stay inactive. Tick the single-send box only after checking the masked destination. The Worker allows up to three test submissions per 15-minute IP window. Neither the guest form nor the test request chooses a recipient. Check the provider receipt and device separately. Turn both switches off afterwards. Phone OTP delivery is configured separately in Supabase.

## One real test at a time

Use a consenting test device and your own inbox. Never paste real values into the repo, a screenshot, a support message or an issue. Copy .env.example to .env locally. Keep the file private. Use trial allowances only after confirming your account and destination qualify. Do not upgrade automatically.

1. [Twilio trial](https://www.twilio.com/docs/usage/tutorials/how-to-use-your-free-trial-account). Verify your own destination. Trials can restrict countries, numbers and content. For the UK test mobile, check UK eligibility before testing. Configure TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN. TEST_MOBILE must be an international number beginning with +. SMS_FROM must be a permitted SMS sender. Trial accounts may require Twilio's console or preset content instead of arbitrary text.
2. [WhatsApp Sandbox](https://www.twilio.com/docs/whatsapp/sandbox). Use the account's Try out WhatsApp screen. From the test device follow its join instruction, confirm membership and send a fresh inbound message before testing a free-form reply. Set WHATSAPP_FROM to the sandbox number with + and without a whatsapp prefix. Rejoin when expired. A sandbox does not allow arbitrary custom approved templates.
3. [Resend](https://resend.com/docs/api-reference/emails/send-email). Set RESEND_API_KEY, EMAIL_FROM and TEST_EMAIL. Use an authorised sender and the account owner's own address for a first test. Verify a domain before sending to other recipients.
4. Temporarily set ALLOW_SEND=YES in .env. Each line below submits a separate message. Run only the required line. The CLI refuses missing configuration and does not retry automatically.

~~~sh
node --env-file=.env smoke.mjs whatsapp --send-one
node --env-file=.env smoke.mjs sms --send-one
node --env-file=.env smoke.mjs email --send-one
~~~

Return ALLOW_SEND to NO. Check the provider's status by the printed ID and check the device or inbox. Compare timestamps and body. Queued or accepted does not prove delivered. Do not retry on a timeout before checking the provider. No live SMS or WhatsApp test was completed in this delivery.

## Optional automated trial on Cloudflare

Local .env values are independent of Worker secrets. For each required name run npx wrangler@4 secret put NAME. Use an approved WhatsApp sender, the account credentials above and WHATSAPP_FROM. No variables are read from user-entered numbers.

- Staff only. Configure STAFF_MOBILE with an opted-in test phone and STAFF_TEMPLATE with the approved Twilio Content SID beginning HX. The six template parameters are fictional guest name, Italian date/time and party size, verification text, action, optional celebration category or a neutral fallback, and channel. Suggested text follows.

> Gari · PROVA per la sala. Ospite {{1}}. Cena {{2}}. Controllo {{3}}. Indicazione {{4}}. Nota {{5}}. Richiesta dal canale {{6}}. Apri la sala per controllare la richiesta.

- Guest test only. Configure TEST_MOBILE and TEST_OPT_IN=YES only with the device owner's permission. The daily job runs at 09:00 UTC. Only the fictional Marco profile is routed. Each enabled message needs its own pre-approved no-variable Content SID in WA_KIND_TYPE. Missing templates are skipped. The UI shows sample copy, actual templates are configured with the provider.
- Examples include WA_GREET_BIRTHDAY, WA_GREET_ANNI, WA_GREET_FAMILY, WA_GREET_GF, WA_GREET_PARTNER, WA_GREET_FRIEND, WA_GREET_OTHER, WA_GREET_CUSTOM, WA_GREET_DEGREE, WA_GREET_WEDDING, WA_GREET_XMAS, WA_GREET_YEAR, WA_GREET_AUGUST, WA_INVITE_ANNI, WA_WELCOME_RETURN and WA_REGULAR_SATURDAY. Set DISH_TEMPLATE separately with one variable for a dish name. Dish alerts use the explicit subscription list. Each active cycle can trigger once at the daily check. Short-lived specials can be missed between runs.
- Last, set ALLOW_SEND=YES for the Worker. Leave off for demonstrations. Never enable for the public. Run a single controlled trial, inspect pilot_sends, verify on-device, and disable again. Use npx wrangler@4 secret delete ALLOW_SEND to stop outgoing sends. A failed or ambiguous delivery remains recorded for manual reconciliation. Identical desk events are coalesced, as are same-day greetings. Repeated same-day status transitions and multiple simultaneous occasions need separate event IDs before production.
- There is no inbound STOP handler in this pilot. Keep sending disabled if you cannot monitor and honour opt-outs immediately. Do not enter a real guest list. The mobile supplied in chat has not been embedded in any file.

## Budget for Italian recipients, 26 December 2026

[Workers](https://developers.cloudflare.com/workers/platform/pricing/) and [Resend](https://resend.com/pricing) have free allowances. [OVHcloud .it](https://www.ovhcloud.com/it/domains/tld/it/) was €2.99 plus VAT initially, €8.99 plus VAT at renewal. [Messagenet](https://helpcenter.messagenet.com/hc/it/articles/4406882598929-SmartNumber) lists €36.60 annually plus €8.54 activation, with usage separate. A voice line is not automatically a WhatsApp sender.

[Twilio WhatsApp](https://www.twilio.com/en-us/whatsapp/pricing) charges $0.005 each way plus applicable Meta fees. Illustrative [Italy rate comparison](https://raabt.ai/blog/whatsapp-bulk-messaging-meta-rates) uses $0.0300 utility and $0.0795 marketing. [SMS](https://www.twilio.com/en-us/sms/pricing/it) is $0.0927 per outbound segment. 100 charged utility deliveries, 100 marketing deliveries and 10 single-segment SMS cost about $12.88/month or $154.52/year before extras. Check country, templates, service window, taxation and rates before enabling. The example excludes incoming traffic, number rental, verification services, calls and forwarding. Review [WhatsApp policy](https://business.whatsapp.com/policy).

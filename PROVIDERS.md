# Connecting services to the Gari Worker

Run the pilot without credentials first. Optional provider keys belong in the Cloudflare dashboard as encrypted Worker secrets. You can also run `npx wrangler@4.177.0 secret put NAME` after local deployment setup. Never use GitHub variables for provider credentials, a Supabase service role key, or secrets in web/. Test in separate accounts and set billing limits. Disable a connector by removing the corresponding secret.

## Accounts

1. Create a [Supabase](https://supabase.com/docs/guides/auth) project in the EU for test identities. In Authentication → URL Configuration, set Site URL to the trial origin and allow the exact redirect `https://gari-prova.noctuanorma.workers.dev/auth/callback`. Change the host for other environments. Avoid wildcard redirects.
2. Add `SUPABASE_URL` (the project https://PROJECTREF.supabase.co URL) and `SUPABASE_PUBLISHABLE_KEY`. Start with `AUTH_METHODS=email`. Configure the [email OTP template](https://supabase.com/docs/guides/auth/auth-email-passwordless) to show `{{ .Token }}` for login and signup. Test with an authorised project team address or [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp). Use a test inbox.
3. For [Google](https://supabase.com/docs/guides/auth/social-login/auth-google), create a Web application client and allow consent-screen testers. For [Facebook](https://supabase.com/docs/guides/auth/social-login/auth-facebook), configure Facebook Login and request email access. Use the precise Supabase callback shown under each provider, normally `https://PROJECTREF.supabase.co/auth/v1/callback`. Save provider client IDs and secrets in Supabase. Verify each service before appending its name to AUTH_METHODS.
4. Enable [Phone](https://supabase.com/docs/guides/auth/phone-login) and configure its SMS service in Supabase. Use its test number and code feature first, restrict countries and spending, and turn off test numbers for production. Phone login and restaurant messages use separate configurations. The full enabled list would be `google,facebook,email,phone`. Keep unavailable providers out of the list.
5. Open Accedi / Registrati and choose a provider. Check wrong OTP, returning users, expired sessions and two separate browsers. Supabase access requires a verified email or phone. Social sign-in uses PKCE. The Worker stores a pseudonymous account key, display name, provider, verified email or phone when supplied, and login timestamps in D1. Never send a service role key to the browser. The dashboard displays those contacts to authenticated staff only. Private event labels are excluded. Supabase sessions last up to an hour.

Direct Gari guest codes and staff login work independently of Supabase. Staff access requires the staff secret or an explicitly allow-listed, verified Supabase identity with STAFF_USER_ID and a configured staff key. See SETUP.md. Test both missing and configured providers. Revoke credentials after the trial.

## Sharing

Request a fictional dinner and open **Condividi la prenotazione**, or use the entry in Il mio Gari. The text includes trial status, party size, time in Naples, address, and directions. On supporting phones the system share sheet offers a PNG card. WhatsApp text links, copy, and download are fallbacks. The phone chooses which apps accept the payload. Copy text or download the card when unsupported. No recipient list is read and nobody is contacted automatically. Test cancellation as well as acceptance of the share dialog on iOS and Android.

## Instagram and Facebook

Use the restaurant's own accounts and obtain Nello's authority. In [Meta for Developers](https://developers.facebook.com/docs/instagram-platform/) set up Instagram API with Instagram Login for a professional profile. Grant instagram_business_basic, then set `IG_ID` and `IG_TOKEN`. For a Facebook Page use the Page ID and Page access token under `FB_PAGE_ID` and `FB_TOKEN`. Configure pages_read_engagement and any selection permissions required by the linked app. Verify with an app role before requesting wider access. Choose `GRAPH_VERSION` supported by your app, default v25.0. Track token expiry and rotate before it lapses. These credentials are independent of Facebook customer login.

At minute 17 of each hour the Worker fetches up to 12 items per configured account. It selects up to four per source by caption terms including ramen, lavagna, rolls, menu, events, and #gariweb. #nosito takes priority. Set `SOCIAL_MODE=tag` for explicit selection only. Use the tag near the beginning of the caption. Photos require the guest's optional media permission. Captions can be displayed without a browser request to Meta. The latest matching post drives the artwork. Opening times, seats, and prices are never automatically changed by a caption. Inspect **Guida per Nello → Statistiche e aggiornamenti** for status and manual refresh. Reload the guest screen afterwards. Stale external feeds are hidden after 48 hours. A fresh successful empty feed removes its items.

## Reviews and coverage

Use **Recensioni e articoli** to add or remove a permitted quote or your own summary with attribution. Optional translations can be filled manually. Existing excerpts include Italian, English, German, Spanish, and French. If a translation is unavailable, the Italian original remains. With `DEEPL_KEY` the trial uses [DeepL API Free](https://developers.deepl.com/docs/getting-started/auth) for missing translations on import or publication. Confirm that sending this public text is permitted. Never put private customer details into the editorial feed.

For scheduled imports use an approved publisher or your own HTTPS endpoint. Set `EDITORIAL_URL` and optionally `EDITORIAL_TOKEN` for Bearer authentication. Replace these fictional examples with authorised content. Only entries explicitly marked approved are considered.

~~~json
{
  "entries": [
    {
      "kind": "review", "approved": true, "rating": 5,
      "featured": true, "funny": true,
      "who": "Test", "where": "Example", "date": "2026-12-20",
      "url": "https://example.org/review",
      "text": {"it": "Testo di prova.", "en": "Test copy."}
    },
    {
      "kind": "article", "approved": true,
      "where": "Example", "date": "2026-12-18",
      "url": "https://example.org/article",
      "title": {"it": "Titolo di prova"},
      "text": {"it": "Riassunto di prova."}
    }
  ]
}
~~~

Keep quotes short, at most 115 characters. An editor flags humour and highlights. The Worker ranks approved entries by featured status, humour, rating, and recency. This is a labelled selection. No scraped reviews, fabricated votes, or automatic suppression of criticism. Source links include Tripadvisor, Restaurant Guru, and Sluurpy. No verified Trustpilot listing has been configured.

For optional [Google Places](https://developers.google.com/maps/documentation/places/web-service/policies) enable Places API (New), restrict a server key to the API, set quotas, and verify Gari's Place ID and address before adding `PLACES_KEY` and `PLACE_ID`. There may be a charge. On user request with Maps enabled, reviews are requested in the selected language and shown in provider order with attribution. They are separate from the editorial selection and are not persisted in D1. Confirm current branding, attribution, and regional terms before enabling publicly.

## Data decisions

- The guest can accept, reject, customise, and reopen preferences from the footer. Optional interactive Google Maps, social photos, and aggregate stats default off. The choice is stored locally for 184 days. Essential cookies cover account sessions and isolated visitor requests. A user-initiated external link or identity flow contacts that service. Revoking access blocks future optional loads and does not erase previously sent data.
- With statistics enabled the Worker counts successful sign-ins (including first access) and booking events separately by day, country if available, browser family, OS family, viewport band, referral class, and embed permission. These are independent totals, retained for 30 days. They cannot be used to reconstruct a person's visit history. No raw referral URL, hardware identifiers, tool detection, storage inventory, or persistent device fingerprint is recorded.
- With statistics enabled a separate opt-in is available at booking. It records the broad country, region, screen band, browser, OS, and referral category against that specific request, only if the visitor ticks the box. Staff can also compare contact details across bookings. An always-visible street map loads locally or from the optional Google Static Maps endpoint.
- An IP-derived keyed hash changes every 15 minutes for abuse limits on code requests, lookups, imports, and test sends. Expired limits and sessions are cleaned hourly. Submitted web bookings separately store a Cloudflare IP for staff review for 24 hours, with hourly expiry cleanup. Network providers may separately process IP addresses. Review their logs and agreements. The trial does not implement a complete legal notice or consent audit trail.
- Before inviting real guests, define a controller, purposes, retention, rights contact, processors, transfers, user deletion and consent records. Review [Italian cookie guidance](https://www.garanteprivacy.it/faq/cookie). Treat marketing, date reminders, dish alerts, and sharing occasions with staff as separate choices. Never infer a return to Naples by tracking someone's phone. Use only an explicitly supplied return date.

See [GO-LIVE.md](GO-LIVE.md) for the separate 24-hour booking check, consent-based visit reports, deletion, and deployment configuration. The session report uses an in-memory identifier and is separate from aggregate event totals.

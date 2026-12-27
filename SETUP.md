# Gari | Deploy the dashboard and test it

This is a cumulative update for neapolitanowl/gari after PR #4 (555f3e5c5b12). It includes the previous dashboard patch. Do not apply both. If you already applied the dashboard files locally, use the full ZIP overlay on a clean branch and inspect the diff. You can keep the [existing Cloudflare address](https://gari-prova.noctuanorma.workers.dev/) and D1 database. No domain purchase is needed. This is a public trial. Use fictional bookings and your own authorised test destinations. Table counts reflect the configured trial records. Set the real table layout only after validating how service works. No real tables are reserved.

## 1. Push and deploy

Use the patch **or** the full ZIP. With the patch in Downloads, run these commands from a clean local clone using Node 24.

~~~sh
git switch main
git pull --ff-only
git switch -c feat/osteria
git apply --check ~/Downloads/Gari-osteria.patch
git apply --index ~/Downloads/Gari-osteria.patch
npm test
git diff --cached --stat
git commit -m "feat: add Gari staff roles, table limits, cellar, menu imports and dish alerts"
git push -u origin feat/osteria
gh pr create --base main --title "Gari | Sala, cantina, lavagna e accessi dello staff" --body-file PULL_REQUEST.md
~~~

If a check fails, stop before committing. For the ZIP, copy the contents of gari/ including dotfiles into the feature branch. Replace both git apply commands with `git add -A`. The last command requires GitHub CLI. You can also open the pull request in GitHub using the same title and PULL_REQUEST.md.

Merge it, then open [Deploy private Gari pilot](https://github.com/neapolitanowl/gari/actions/workflows/deploy.yml). If no run has started for the new main commit, select **Run workflow → main → Run workflow**. The workflow retains its historical name. It tests the code, applies the D1 migrations and pilot.sql, and deploys the public Worker. Avoid rerunning an older checkout. Keep the existing GitHub deployment secrets and DB binding. No secrets belong in the ZIP, repository, or chat.

## 2. Get into La sala di Nello

1. In Cloudflare open **Workers & Pages → gari-prova → Settings → Variables and Secrets → Production**. Use type **Secret** for the runtime entries below. Select **Deploy** to apply changes. Previews Base is separate. [Cloudflare instructions](https://developers.cloudflare.com/workers/configuration/secrets/).
2. Keep **DB** bound to the existing D1 database **gari-prova**. In Production replace **STAFF_KEY** with a unique password of at least 10 characters. A longer passphrase is better for this password-only fallback. Save it there first. Enter only the value, without quotes or a `STAFF_KEY=` prefix. Never reuse a value shared with guests. Use at least 15 for a standalone production password and protect social accounts with two-step verification. The old Worker used a longer minimum. **GUEST_KEY** is unused in this release.
3. In a private window open [Gari](https://gari-prova.noctuanorma.workers.dev/). Check **Home** is active. Choose **Accedi / Registrati → Area riservata allo staff** and use `nello` with the new password. A staff session lasts eight hours. Changing the key signs out old staff sessions.
4. If it fails, the new screen distinguishes a missing or too-short key, rejected credentials, database trouble and rate limits. After six attempts in a 15-minute window wait up to 15 minutes. A browser password prompt before the site loads indicates a different deployment or an upstream access rule. Check the active deployment and hostname. A missing contacts8 table means the database step has not run on the bound database. Run the new main workflow.
5. Open **Servizi** to check which logins the Worker advertises and which WhatsApp settings are missing. The panel checks configuration presence. Real credentials must still be tested. The public [status response](https://gari-prova.noctuanorma.workers.dev/api/guest) in a signed-out browser lists `providers`. An empty array means only the built-in Gari code and staff access are available.

## 3. Enable common sign-ins

In the [Supabase dashboard](https://supabase.com/dashboard) choose **New project**. Create a free organisation if needed, name the project gari-auth, choose an EU region, and generate a database password. Save it privately. Gari keeps restaurant records in Cloudflare D1. No tables or SQL are needed in Supabase. Wait for project creation, then open **Connect** to copy the Project URL. Under **Project Settings → API Keys** copy the publishable key (sb_publishable_…). Never paste the database password, secret key, service role key, or provider client secret into the Worker as its publishable key.

Under Authentication → URL Configuration use these exact values.

| Setting | Value |
| --- | --- |
| Site URL | `https://gari-prova.noctuanorma.workers.dev` |
| Allowed redirect | `https://gari-prova.noctuanorma.workers.dev/auth/callback` |
| Callback in Google and Facebook | `https://PROJECTREF.supabase.co/auth/v1/callback` using the actual value displayed by Supabase |

Add the following three Worker secrets in Production. No service role key is needed.

| Name | Value |
| --- | --- |
| SUPABASE_URL | `https://PROJECTREF.supabase.co` with the real project reference, no trailing slash |
| SUPABASE_PUBLISHABLE_KEY | Project publishable key |
| AUTH_METHODS | Start with `google` if testing Nello’s sign-in first or `email` for the simplest code test. Once all four work, use `google,facebook,email,phone` |

- **Email** — Enable new signups. In both the Magic Link and Confirm signup templates include `{{ .Token }}`. Test a team inbox first. Configure custom SMTP for general delivery. [OTP instructions](https://supabase.com/docs/guides/auth/auth-email-passwordless).
- **Mobile** — Enable [phone login](https://supabase.com/docs/guides/auth/phone-login) and configure an SMS provider inside Supabase. Use a test number and test code first. Enter a full international number for login. Real SMS may cost money. Set geographic and spending limits. SMS authentication and the WhatsApp sandbox are separate.
- **Google and Facebook** — Set up a web OAuth client in [Google](https://supabase.com/docs/guides/auth/social-login/auth-google) and a Facebook Login app in [Meta](https://supabase.com/docs/guides/auth/social-login/auth-facebook). Register the Supabase callback above. Configure authorised testers and email access. Enter the client credentials in the matching Supabase providers and enable them. Check provider review and publication requirements before opening to everyone.
- **Optional personal access for Nello** — Have him sign in once. Verify his identity with him, then copy his exact Supabase user UUID from Authentication → Users to the Worker secret `STAFF_USER_ID`. Keep a strong `STAFF_KEY`. On his next verified provider sign-in he enters the staff area. Leave this unset for staff password access only. The link grants staff access to all verified methods on that Supabase identity. Use a dedicated identity.
- **Check each method** in a new private window. Try a wrong code, a correct code, logout, and a returning login. Verify a normal account cannot see the dashboard. Staff can see provider-confirmed contact details when returned by the provider. A name on a social profile cannot prove who will turn up.

### Google and Facebook, click by click

1. Open [Google Cloud clients](https://console.cloud.google.com/auth/clients). Choose a project or create one. Under Google Auth Platform enter Gari as the app name, support and developer emails, select the appropriate audience, and add yourself and Nello as test users. Use the basic openid, email and profile scopes. Under Clients choose **Create client → Web application**. Add the Worker site URL as the authorised JavaScript origin and the Supabase callback as the authorised redirect URI. Copy the client ID and client secret to **Supabase → Authentication → Sign In / Providers → Google**. Enable and save. The client secret stays in Supabase.
2. In [Meta for Developers](https://developers.facebook.com/apps/) create or select the restaurant app, choose Facebook Login for website authentication, add the website URL, request email and public profile, and enter the Supabase callback under **Valid OAuth Redirect URIs**. Add testing accounts to the app, accept their invitations, and save the App ID and App Secret inside the Supabase Facebook provider. Review Meta’s privacy, deletion and publication requirements. Social page ingestion uses different permissions and tokens.
3. On the Worker’s Production tab save `AUTH_METHODS` as `google,facebook` after both are enabled. Add `email` and `phone` separately when they are ready. Deploy the runtime change. In a private tab inspect /api/guest for the providers list. Try **Accedi / Registrati → Continua con Google**. If redirected to the wrong page, check both callback URLs. A Supabase project URL with a trailing slash will disable these methods. Sign out before changing identities.
4. **Delegate access without sharing a password.** The person signs in once via Google or Facebook and signs out. Nello signs in with `nello` and his staff password, goes to **Ospiti**, confirms the verified email and provider in person, then chooses **Nomina amministratore**. The person must log in again with the same provider. Use **Revoca accesso alla sala** to invalidate their sessions. Nello can promote his own Google account this way. Delegates see contact data, bookings, tools and menus. Only the owner can grant or revoke roles. Keep the owner password private. `STAFF_USER_ID` is optional for direct owner access. Leave it blank for the simplest setup.

## 4. Send one real WhatsApp test to your own phone

**First rotate credentials.** In Twilio → Account → API keys & tokens, rotate the exposed Auth Token, remove the exposed API key and create a new Standard API key. Check recent messaging logs, account users and billing. Replace any affected credentials in existing integrations. Do not use screenshots of secrets, commit them, or paste them in chat.

1. In [Twilio’s WhatsApp Sandbox](https://www.twilio.com/docs/whatsapp/sandbox) activate the sandbox. From your WhatsApp send the exact `join …` phrase to the displayed number. Wait for confirmation, then send `Ciao Gari`. Test within 24 hours of an inbound message. Check trial eligibility, credit, and charges first.
2. In the same Cloudflare Production screen add these as separate secrets. Do not include `whatsapp:` in either phone number. Use plus sign and digits only.

| Name | Value |
| --- | --- |
| TWILIO_ACCOUNT_SID | Your sandbox account SID beginning AC |
| TWILIO_API_KEY_SID | New Standard API Key SID beginning SK |
| TWILIO_API_KEY_SECRET | The new matching key secret, shown only when created |
| WA_LIMIT | Set this integer to the smaller of your remaining WhatsApp allowance and 100. Zero blocks sends. |
| TEST_TEMPLATE_SID | Optional HX Content SID for an enabled test template without variables |
| WHATSAPP_FROM | Twilio’s sandbox sender number |
| TEST_MOBILE | Your own joined mobile in international format, e.g. `+44…` |
| ALLOW_LAB | `YES` for this test |
| ALLOW_SEND | `YES` for this test |

The account SID always begins AC, including when using an API key. Alternatively remove both TWILIO_API_KEY entries and use a newly rotated `TWILIO_AUTH_TOKEN` with the AC account. Verify the sender in your Twilio console. The shared Sandbox and Try out WhatsApp may show different senders. Copy the exact one for your connected test setup. The deployed lab can tick **Usa il modello di prova Twilio** to submit TEST_TEMPLATE_SID instead of free text. Confirm the template and recipient before sending. Untick to test a custom example when permitted. A template with variables needs those variables and cannot be used by this shortcut.

The standard trial lasts 30 days with 100 WhatsApp messages in total. Check the actual balance and expiry in the console. The Worker caps its outgoing attempts across the lab and scheduled paths, even if a provider response fails. It cannot count the Console, other applications, local CLI, or inbound traffic. If there are 93 units left and this Worker has already attempted 3, set WA_LIMIT to at most 96, with a margin for other usage. Keep a single D1 for the pilot.

3. Leave `TEST_OPT_IN` unset or `NO` and `STAFF_TEMPLATE` unset to keep background tests off. Deploy the secrets. Sign in as staff and select **Servizi → Prova i messaggi**. Choose **Compleanno** or another example, choose **WhatsApp**, enter your joined number, tick the confirmation and press **Invia una prova** once. A different number is rejected. The screen uses fictional messages. There are 13 scenarios.
4. Check your phone and Twilio Messaging Logs. A queued SID only confirms acceptance. If the message does not arrive, check sandbox membership, the 24-hour window, the sender, and trial restrictions before repeating. Turn **ALLOW_SEND** and **ALLOW_LAB** back to **NO** and deploy. No automated messages go to actual customers.
5. For SMS add `SMS_FROM` using an enabled Twilio sender. For email add `RESEND_API_KEY`, `EMAIL_FROM` and `TEST_EMAIL` with an authorised sender and your inbox. Use the same lab gates for a controlled send. See MESSAGING.md for separate automated demonstration templates.

### Testing a favourite dish

In **Lavagna e prezzi** add Provola furai, archive it, and in another private window sign in with a Supabase-verified phone. At the bottom of La lavagna choose **Avvisami quando ritorna**, select the dish, tick the WhatsApp box and save. As staff, restore the same dish. Check the watcher count and preview queue. One activation creates one notice per watching account. Price changes create none. No automatic customer campaigns are enabled.

A real automatic test additionally requires `ALLOW_SEND=YES`, `ALLOW_DISH_TEST=YES`, `TEST_OPT_IN=YES`, the same verified phone in `TEST_MOBILE`, and an approved `DISH_TEMPLATE` accepting one dish variable. Only enable for a controlled test. The template text lives in Twilio, for example “È tornata la {{1}}! Ti teniamo un posto da Gari?” A standard sandbox welcome template is not a marketing template. With a trial use **Servizi → Prova i messaggi** to preview the dish scenario instead. The scheduled check revalidates the selected dish, active cycle, consent and number, and expires stale previews after 24 hours. Switch off all gates afterwards. A production launch still needs inbound opt-out handling, delivery receipts, approved templates and a reviewed consent process.

## 5. Map, reviews and menu

- A local street map is included and visible from the start, even with **Solo necessari**. For a Google image on first load, enable [Maps Static API](https://developers.google.com/maps/documentation/maps-static/usage-and-billing), restrict the key to that API, set a daily quota, and add `GOOGLE_STATIC_MAP_KEY`. Billing is required and charges may apply. The Worker requests a fixed restaurant map and falls back to the local map on errors. Interactive Google content and social embeds are opt-in.
- Try **Come raggiungerci → Piazza Garibaldi → Taxi**. A saved OSRM route gives about 7.9 km and 12 minutes before traffic. The indicative daytime fare is €13.35, or €16.85 at night or on a public holiday. It excludes waiting and extras. Check the [municipal tariff](https://static-www.comune.napoli.it/wp-content/uploads/2025/05/Tariffario_Taxi.pdf) before launch. Other origins near Naples use Photon and OSRM on request. Check the matched location for ambiguous names. Public endpoints are rate-limited and best-effort. For busy traffic set GEOCODER_URL and ROUTER_URL to compatible providers. Transit links open Google directions.
- **Chi siamo** is a newspaper-style story with press and diner excerpts. Tripadvisor links point to individual reviews. Sluurpy uses the reviewer’s name as a text fragment. Browsers without fragment support open the listing. New editorial entries should use the most specific source URL available.
- **Lavagna e prezzi** controls dishes and prices. Hide the historical example to show only current dishes. Wine suggestions follow ingredient keywords and the mix of active dishes. Confirm bottles with staff. Names and descriptions entered by staff remain in their original language. The interface and curated text have Italian, English, German, Spanish, and French versions.

## 6. Operations, data and portability

- **Calendar.** Set tables and seats per table in Calendario. Save a default and date overrides. One service per evening. A party of five consumes two four-seat units. Pending and waitlist entries reserve nothing. The server checks capacity again at confirmation. A date override can reduce capacity only if existing confirmed parties still fit. This model cannot allocate irregular tables, seating zones or overlapping turns. Before configuration the trial accepts requests without an accurate availability display.
- **Cantina.** Add a bottle, type, optional price and comma-separated pairing terms. Available bottles are ranked by ingredient terms and style. Manual overrides have priority. Once a cellar is populated unavailable bottles are excluded. The historical tasting menu is an example with its original text. Hide it to use the working menu only.
- **Import.** The default Workers AI binding provides best-effort image conversion, which can describe a photo instead of reliably reading handwriting. The deployment token needs access to deploy the AI binding. If necessary remove the two-line [ai] block from wrangler.example.toml to launch without it. Text paste still works. An optional restricted Google Cloud Vision API key `VISION_API_KEY` takes precedence for handwriting. Enable billing and impose quotas before using it. Never photograph customers or personal data. The browser resizes local photos and the Worker forwards them for processing without retaining the image. Review every row, price, wine and omission.
- **Social.** See PROVIDERS.md for IG_ID, IG_TOKEN, FB_PAGE_ID, FB_TOKEN and GRAPH_VERSION. Set `SOCIAL_MODE=tag` for explicit #gariweb posts only. Posts sync hourly at minute 17 UTC. A caption like `#gariweb #offerta 06/01/2027 Cena della Befana` creates a home highlight through that date in Rome. Use #evento for events or #nosito to exclude a post. A manual offer overrides an automatic highlight. For prices use **Foto e offerte → Usa il testo** or **Leggi la foto**. Format one dish per line, e.g. `Provola furai € 12 → Fiano`. Match the saved wine name. Check before publishing. Repeating a normalised name reuses its ID. A substantially different spelling needs manual editing. The dashboard lists recent revisions for reuse.
- **Ratings.** Dated source snapshots are Tripadvisor 4.6/5 (125) and Sluurpy 4.3/5 (1,990). Verify before refreshing web/feste.js. Google Maps returns the current rating and userRatingCount on request when PLACES_KEY and PLACE_ID are enabled. See PROVIDERS.md. The website never invents an aggregate across platforms.
- **Backups.** In a private directory outside Git, export with `npx wrangler@4.177.0 d1 export gari-prova --remote --output=/PRIVATE/PATH/gari.sql` after configuring Wrangler. The dump contains personal and session data. Encrypt it, restrict access, and rehearse restoration in a separate test database. For a move, migrate menu, wine, reservation and profile data, omit old sessions and keys, and reconfigure provider redirects. D1 uses SQLite, and authentication stays with Supabase. Porting to PostgreSQL requires adapting SQL, JSON functions and bindings.
- **Before launch.** Confirm service rules and prices with Nello, test the real providers, enforce stronger owner access and MFA, define deletion, retention, opt-out and audit procedures, test recovery and remove trial data. The public site remains a trial. No changes to the domain or DNS are required.

## Per Nello | La prova in cinque minuti

1. Apri il sito e prova **Prenota** con un nome inventato e `prova@example.invalid`. È una simulazione. Non si blocca nessun tavolo.
2. Tocca **Accedi / Registrati → Area riservata allo staff**. Entra con `nello` e la password che ti dà Dom. Tocca **Sala di Nello** per tornare al pannello.
3. In **Prenotazioni** apri **Storico e controlli**. Se qualcuno chiama, tocca **+ Prenotazione telefonica** e inserisci nome, numero o email, giorno, ora e coperti. Il sito crea una scheda anche senza iscrizione. Per i numeri esteri metti il prefisso internazionale.
4. In **Ospiti** cerca nome, telefono o email. **Dichiarato** vuol dire che qualcuno ha scritto quel recapito. Se un numero compare su più schede, potrebbero usarlo più persone della stessa famiglia. Richiama e, solo dopo il controllo, tocca **Ho verificato il recapito**. La conferma della prenotazione è un passaggio separato. Registra presenze e assenze dal giorno della cena.
5. In **Lavagna e prezzi** tocca **+ Nuovo piatto**, scrivi nome, ingredienti e prezzo e salva. Il vino compare da solo. **Archivia** toglie il piatto dalla lavagna. Con **Rimetti in lavagna** lo fai tornare. Controlla il risultato sul sito. In **Andamento** trovi i coperti e gli esiti. Quando hai finito, tocca **Esci**.

## Pilot limits

Booking records stay in D1 until cleared by the operator. No raw IP or device fingerprint is saved by this app. An optional, unticked booking setting, available with statistics enabled, shares broad country, browser, OS and referral category with staff. Treat these as context only. Don’t use this pilot with live diners until capacity, reconfirmation, privacy notices, retention and deletion, access controls, consent and messaging opt-outs have been operationally reviewed. Existing accounts cannot retroactively supply missing contacts.

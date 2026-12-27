# Gari · open preview and staff dashboard

**Start with [SETUP.md](SETUP.md)** for Cloudflare, sign-in providers, the WhatsApp sandbox, maps, and the Italian walkthrough.

Anyone with the workers.dev link can open the homepage, menu, reviews, map controls and booking calendar without signing in. Reservations are a simulation. The database stores trial requests, so use fictional guests. Keep external messaging disabled during public testing. The public app has a noindex directive. Anyone can still visit it.

## Updating the existing Cloudflare Worker

The patch targets neapolitanowl/gari after PR #4. From a clean clone, download the patch into Downloads and run the following on macOS.

~~~sh
git switch main
git pull --ff-only
git switch -c feat/gari-dashboard
git apply --check ~/Downloads/Gari-dashboard.patch
git apply --index ~/Downloads/Gari-dashboard.patch
npm test
git diff --cached --stat
git commit -m "feat: add Nello's booking desk, guest checks, menu editor and travel estimates"
git push -u origin feat/gari-dashboard
gh pr create --base main --title "Gari | Nello’s dashboard, guest access and the public menu" --body-file PULL_REQUEST.md
~~~

If using the complete ZIP instead, copy its contents including dotfiles into the clean feature branch, then replace both git apply steps with `git add .`. Use one method only. The ZIP contains no .git metadata, environment secrets or customer data.

Review and merge. In [GitHub Actions](https://github.com/neapolitanowl/gari/actions/workflows/deploy.yml) run **Deploy private Gari pilot** on the new main if it has not already deployed. The workflow name is retained for compatibility. Use a new run. Existing GitHub secrets and the same D1 database are sufficient. The workflow applies the additive `pilot.sql` schema before publishing. Do not delete or recreate the database.

After a successful deployment open [Gari](https://gari-prova.noctuanorma.workers.dev/) in a fresh private tab. No browser credential prompt should appear. A response from the Worker never includes a WWW-Authenticate challenge.

## Access

- **Visitor** · Opening the website creates no guest identity. Submitting a trial request uses a nickname, a phone number or email, and a random browser session valid for 24 hours. The visitor can see and cancel their own requests from this session. Signing in to a different profile does not merge the visitor's test record.
- **Registered guest** · Choose Accedi / Registrati, enter a test nickname and create a profile. Save the private access code shown once in a password manager. The code lets you sign back in from a different browser. It is a bearer credential. Anyone with it can access the test profile. There is no recovery service for lost codes. Profiles created with this method have no verified telephone or email. They cannot confirm reservations or act as staff. Code sessions last eight hours.
- **Google and Facebook** · Follow [PROVIDERS.md](PROVIDERS.md) for Supabase, redirects, and provider credentials. With no provider configured the buttons show Da attivare. Email and SMS OTP appear as disabled until configured. OAuth requires a live connection and sends data to that provider. Never use a public customer identity as the staff credential.
- **Nello** · Choose Accedi / Registrati → Area riservata allo staff. Use `nello` and the existing Cloudflare Worker secret `STAFF_KEY`. The password must be at least 16 characters. Set a fresh 40-character password distinct from any old GUEST_KEY. If missing, add a strong random 40-character value in Cloudflare → Workers & Pages → gari-prova → Settings → Variables and Secrets → Secret. GUEST_KEY is no longer needed. The site opens even without a staff secret. Changing STAFF_KEY revokes prior staff access. The session expires in eight hours. Staff access is a trial feature, with no MFA yet.
- Use [MESSAGING.md](MESSAGING.md) for controlled, opt-in tests. Public guest submissions go to the dashboard and do not trigger paid messages. The existing controlled staff test and demonstration scheduler remain separate. A WhatsApp code or contact does not establish attendance.

## Nello, ecco come provarlo

1. Apri il sito come farebbe un cliente. Tocca **Prenota** e invia una richiesta con un nome inventato e un recapito di prova. Nessun tavolo viene bloccato davvero.
2. Tocca **Accedi / Registrati** in alto a destra e poi **Area riservata allo staff**. Entra con il tuo utente e la password ricevuta da Dom. Per tornare al pannello mentre sei collegato tocca **Sala di Nello**.
3. In **Calendario** seleziona il giorno. Il numero sotto la data comprende anche le richieste in attesa. In **Prenotazioni** puoi filtrare, confermare, mettere in lista, annullare e, dal giorno della cena, segnare le presenze o le assenze. Tocca **Aggiorna** per vedere le nuove richieste.
4. In **Andamento** trovi i coperti confermati dei prossimi sette giorni e gli esiti degli ultimi 30 giorni. In **Ospiti** cerca un profilo per nome, email o telefono. Puoi consultare i dati disponibili, le ricorrenze condivise e lo storico. Sospendere il profilo interrompe le sessioni. I tavoli non vengono cancellati.
5. Apri **Lavagna e prezzi** per aggiornare piatti e prezzi. Vai su **Servizi** per gestire le chiusure e provare i messaggi. Per terminare tocca **Esci** nel pannello.

## Development

Use Node.js 24. Run `npm test` then `npm run dev`. Open http://localhost:4173/. The local Worker uses a fresh SQLite database and a random staff password displayed only in the terminal on startup, unless STAFF_KEY is already defined. Restart to clear the in-memory database. The local server never loads your real provider tokens. Deploy only `pilot.mjs` via the supplied Worker configuration.

For first-time setup on another account, create a fresh D1 database named gari-prova and add Actions secrets CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN and GARI_D1_ID. Restrict access to the target account. The deploy workflow tests the project and applies both database scripts. For a local Wrangler deployment, run the following from a fresh checkout.

~~~sh
npx --yes wrangler@4.177.0 login
GARI_D1_ID='YOUR-DATABASE-UUID' node configure.mjs
npm test
npx --yes wrangler@4.177.0 d1 migrations apply gari-prova --remote
npx --yes wrangler@4.177.0 d1 execute gari-prova --remote --file=pilot.sql
npx --yes wrangler@4.177.0 deploy
~~~

The trial dashboard reads up to 2,000 recent profiles and 5,000 bookings. Trial records persist in D1 until cleared by the operator. Before handling real diners implement actual table capacity, verified contacts, staff MFA, retention and erasure, abuse controls for production, and review the privacy notice and rights to the published content.

## 5 · Services and costs

See [PROVIDERS.md](PROVIDERS.md) for login, feeds, data handling, and sharing. See [MESSAGING.md](MESSAGING.md) for the test panel, provider setup, and message costs.

| Component | Recommendation for the trial | Expected cost |
| --- | --- | --- |
| Hosting, API, database, HTTPS | Free Workers and D1, workers.dev URL | €0 within free quotas |
| Development and maintenance | Dom | €0 |
| Optional .it domain | [OVHcloud](https://www.ovhcloud.com/it/domains/tld/it/) | €2.99 initially, €8.99 annual renewal, plus VAT |
| Alternative .it | [Netsons](https://www.netsons.com/registrazione-dominio) | €4.99 initially, €8.35 annual renewal, plus VAT |
| [Supabase Auth](https://supabase.com/pricing) | Free for testing, may pause when inactive | €0 within limits, SMS separate |
| Messaging, translation, Google Places, phone | Off by default. Check billing, sender and country costs before activation | Usage dependent |

Quoted prices checked 26 December 2026. Assuming unchanged rates, three years of OVHcloud cost €20.97 plus VAT versus €21.69 for Netsons. Five years cost €38.95 versus €38.39. The difference is tiny. Choose OVHcloud for the lower initial outlay. Search for **gariosteria.it** or **garigiappoletana.it** at checkout. Availability is unconfirmed. Make Nello or his business the registrant. Buy just the domain, enable renewal, and use MFA. Check mail records before switching DNS. When a separate production deployment is ready, add the zone to Cloudflare, copy the DNS records, change registrar nameservers, then connect the production Worker under Domains & Routes → Custom Domain. Update the auth redirect allow-list. Keep the pilot private.

## 6 · Maintain it

- Weekly check failed runs, feed freshness, and provider delivery logs. Check actual guest receipts and opt-outs before resending. Keep test sending disabled between trials.
- Monthly check provider limits, refresh expiring keys, test a booking on mobile, review stored data, and update the pinned Wrangler version in a branch. Review app access when staff change.
- Before a migration export D1 privately, test restoration to a separate database, and retain a working Worker version for rollback. Keep exports outside the repo. Remove pilot data and revoke test tokens at the end.
- For a public launch add transactional capacity and closures, verified booking ownership and reconfirmation, duplicate controls and cancellation, Google Calendar reconciliation, real customer routing, staff MFA, signed delivery callbacks, unsubscribe processing, retention and deletion procedures, and a reviewed privacy notice. Check hours, prices, allergens, photos, and permissions with Nello. Keep all staff tools behind authenticated APIs. The calendar and verification states are simulations.

## Source map

`web/` holds the frontend, fonts, licences, and photography. `server.mjs` handles validation, visits, menus, and event planning. `build.mjs` assembles the worker assets. `pilot.mjs`, `account.mjs`, `feeds.mjs`, `trial.mjs`, and `channels.mjs` implement the standalone deployment. `drizzle/` and `pilot.sql` contain both database steps. The optional Drizzle development packages are only needed for schema generation. `test.mjs`, `qa.mjs`, and `check.mjs` and `access.test.mjs` run offline.

Gari photography and branding from [the restaurant](https://gariosteriagiappoletana.eatbu.com/?lang=it) are supplied for private review. The trial menu uses a historical Instagram example. See web/home.js for review and press sources. Confirm reuse rights before publishing.

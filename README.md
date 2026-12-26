# Gari Osteria Giappoletana · private trial

Dom maintains the code. Nello only needs a link, his own password, and the Italian guide. This is a private test of reservations and content. Use invented guests, dates, and bookings. Only use your own approved test identities and destinations for external services.

## 1 · Run locally

Unzip Gari-GitHub.zip, open a terminal inside `gari`, and use Node.js 24. No npm install is needed for the app or tests.

~~~sh
node --version
npm test
npm run dev
~~~

Open http://127.0.0.1:4173/ and stop with Ctrl+C. Local SQLite resets on restart. Local development supplies a trusted identity. Never expose this server to the internet. Cloudflare handles external accounts, feeds, scheduled jobs, and delivery. Those integrations are mocked in the automated tests.

## 2 · Push to neapolitanowl/gari

Check visibility first. The repository was public when checked. The ZIP includes restaurant photography and published excerpts. I recommend switching the repository to private before pushing until Nello has confirmed permissions. If you downloaded a GitHub-generated empty folder already, use the folder from this ZIP. Keep hidden files including `.github` and `.gitignore`.

**For a completely empty remote**, these commands give GitHub a base branch and put the entire application in a reviewable pull request. Run from the extracted folder. Use the HTTPS remote instead if you do not use SSH. The final command requires GitHub CLI with `gh auth login` completed.

~~~sh
git init -b main
git remote add origin git@github.com:neapolitanowl/gari.git
git ls-remote --heads origin
~~~

If that lists any branches, stop here. Clone the existing repository in a different directory, switch to a feature branch from the current base, then copy in the extracted files including dotfiles. Preserve the existing .git directory. Never force-push. If the command succeeded with no branches, continue.

~~~sh
git commit --allow-empty -m "chore: initialise Gari"
git push -u origin main
git switch -c feat/gari-private-pilot
git add .
git diff --cached --stat
git status --short
~~~

Check that there are no credentials, private phone numbers, `.env` files other than `.env.example`, or database exports. Then run the following.

~~~sh
npm test
git commit -m "feat: add multilingual Gari booking and messaging pilot"
git push -u origin feat/gari-private-pilot
gh pr create --base main --head feat/gari-private-pilot --title "Gari | Private restaurant pilot for Nello" --body-file PULL_REQUEST.md
~~~

Alternatively open [Pull requests](https://github.com/neapolitanowl/gari/pulls), choose the same base and branch, and paste [PULL_REQUEST.md](PULL_REQUEST.md). Check the offline test job, review, and merge. Deployment runs from main only.

## 3 · Publish the protected trial from GitHub

[GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) rule out using Pages to run the business. GitHub stores the code and runs CI. A [Cloudflare Worker](https://developers.cloudflare.com/workers/platform/pricing/) serves the frontend, API, and scheduled tasks. [D1](https://developers.cloudflare.com/d1/) stores trial data. The Cloudflare database is separate from the local and ChatGPT previews.

1. In a free Cloudflare account enable a workers.dev subdomain. Create a fresh **D1** database named **gari-prova**. Copy its UUID and your Cloudflare account ID. Check that no Worker called gari-prova already belongs to another project.
2. Create an [API token](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/) restricted to that account with Workers Scripts Edit and D1 Edit. No domain or DNS permissions are needed for the trial. Protect the account with MFA.
3. In GitHub, use Settings → Secrets and variables → Actions. Add repository secrets `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, and `GARI_D1_ID`. If available use environment secrets under `gari-pilot` and restrict deployment to main. Review workflow changes before merging.
4. After merge open Actions → Deploy private Gari pilot → Run workflow → main. The workflow tests, generates a config, applies migrations to the pilot DB, and publishes the Worker. The deploy log shows the HTTPS address. First access should return a password challenge.
5. In Cloudflare open Workers & Pages → gari-prova → Settings → Variables and Secrets. Add **two secret values** named `STAFF_KEY` and `GUEST_KEY`. Generate different random passwords of at least 40 alphanumeric characters using your password manager. Save and deploy the secrets. Do not put them in GitHub or in the site code.
6. Open the HTTPS address with username **nello** and the staff password. In another private browser use **ospite** and the guest password. The second tester shares the fictional Marco profile until signing in with a configured provider. Close the private session to clear Basic authentication. Send Nello the link and his password separately.
7. For automatic deployments after subsequent merges, set repository **variable** `GARI_AUTO_DEPLOY` to `true`. With it unset, releases are manual. The test workflow still runs on push and pull request.

### Alternative first deployment from a terminal

If you prefer to avoid storing the Cloudflare token in GitHub, skip the deployment workflow. Create the D1 database once and use the returned UUID. If it already exists skip the create command. The config generator refuses to overwrite a file.

~~~sh
npx --yes wrangler@4.177.0 login
npx --yes wrangler@4.177.0 d1 create gari-prova
GARI_D1_ID='REPLACE-WITH-UUID' node configure.mjs
npm test
npx --yes wrangler@4.177.0 d1 migrations apply gari-prova --remote
npx --yes wrangler@4.177.0 d1 execute gari-prova --remote --file=pilot.sql
npx --yes wrangler@4.177.0 deploy
npx --yes wrangler@4.177.0 secret put STAFF_KEY
npx --yes wrangler@4.177.0 secret put GUEST_KEY
~~~

Use only `pilot.mjs` as the standalone entry point. It replaces the preview identity header and checks access on the server. The generated dist/server module alone is unsafe for public hosting.

## 4 · Nello, prova così

**Apri il sito dal telefono** con il nome utente nello. Per questa prova usa solo dati inventati. I tavoli non si prenotano davvero.

- In fondo alla pagina apri **Guida per Nello**. Entra in **Aggiorna la lavagna**. Aggiungi un piatto e il prezzo. Quando finisce toglilo dalla lavagna. Quando torna, riattiva la stessa voce per mantenere le richieste di chi lo aspetta.
- Fai chiedere a Dom un tavolo per cinque dal profilo ospite. Riapri la guida e controlla data, ora, coperti e stato. Se leggi che il numero è da verificare, la prenotazione resta da controllare. Un accesso social da solo non garantisce che la persona si presenti.
- In **Prova i messaggi** scegli compleanno, invito, sabato o un altro esempio. Puoi leggere il testo anche senza spedire nulla. Se il canale è grigio, Dom deve prima collegarlo.
- In **Recensioni e articoli** aggiungi solo un testo autorizzato con fonte e link. In **Statistiche e aggiornamenti** puoi controllare le ultime importazioni. Dopo il collegamento ai social, usa #gariweb per segnalare un post e #nosito per escluderlo.
- Scrivi a Dom cosa tenere, cosa cambiare e cosa ti ha fatto perdere tempo. Per un problema bastano una schermata senza dati personali, il telefono usato e l’ultimo pulsante premuto.

## 5 · Services and costs

See [PROVIDERS.md](PROVIDERS.md) for login, feeds, data handling, and sharing. See [MESSAGING.md](MESSAGING.md) for the test panel, provider setup, and message costs.

| Component | Recommendation for the trial | Expected cost |
| --- | --- | --- |
| Hosting, API, database, HTTPS | Free Workers and D1, workers.dev URL | €0 within free quotas |
| Development and maintenance | Dom | €0 |
| Optional .it domain | [OVHcloud](https://www.ovhcloud.com/it/domains/tld/it/) | €2.99 initially, €8.99 annual renewal, plus VAT |
| Alternative .it | [Netsons](https://www.netsons.com/registrazione-dominio) | €4.99 initially, €8.35 annual renewal, plus VAT |
| [Supabase Auth](https://supabase.com/pricing) | Free for testing, may pause when inactive | €0 within limits, SMS separate |
| [Apple Developer](https://developer.apple.com/programs/whats-included/) | Defer unless an eligible membership is available | US$99 per membership year or local equivalent |
| Messaging, translation, Google Places, phone | Off by default. Check billing, sender and country costs before activation | Usage dependent |

Quoted prices checked 26 December 2026. Assuming unchanged rates, three years of OVHcloud cost €20.97 plus VAT versus €21.69 for Netsons. Five years cost €38.95 versus €38.39. The difference is tiny. Choose OVHcloud for the lower initial outlay. Search for **gariosteria.it** or **garigiappoletana.it** at checkout. Availability is unconfirmed. Make Nello or his business the registrant. Buy just the domain, enable renewal, and use MFA. Check mail records before switching DNS. When a separate production deployment is ready, add the zone to Cloudflare, copy the DNS records, change registrar nameservers, then connect the production Worker under Domains & Routes → Custom Domain. Update the auth redirect allow-list. Keep the pilot private.

## 6 · Maintain it

- Weekly check failed runs, feed freshness, and provider delivery logs. Check actual guest receipts and opt-outs before resending. Keep test sending disabled between trials.
- Monthly check provider limits, refresh expiring keys, test a booking on mobile, review stored data, and update the pinned Wrangler version in a branch. Review app access when staff change.
- Before a migration export D1 privately, test restoration to a separate database, and retain a working Worker version for rollback. Keep exports outside the repo. Remove pilot data and revoke test tokens at the end.
- For a public launch add transactional capacity and closures, verified booking ownership and reconfirmation, duplicate controls and cancellation, Google Calendar reconciliation, real customer routing, staff MFA, signed delivery callbacks, unsubscribe processing, retention and deletion procedures, and a reviewed privacy notice. Check hours, prices, allergens, photos, and permissions with Nello. Do not simply remove the password gate. The calendar and verification states are simulations.

## Source map

`web/` holds the frontend, fonts, licences, and photography. `server.mjs` handles validation, visits, menus, and event planning. `build.mjs` assembles the worker assets. `pilot.mjs`, `account.mjs`, `feeds.mjs`, `trial.mjs`, and `channels.mjs` implement the standalone deployment. `drizzle/` and `pilot.sql` contain both database steps. The optional Drizzle development packages are only needed for schema generation. `test.mjs`, `qa.mjs`, and `check.mjs` run offline.

Gari photography and branding from [the restaurant](https://gariosteriagiappoletana.eatbu.com/?lang=it) are supplied for private review. The trial menu uses a historical Instagram example. See web/home.js for review and press sources. Confirm reuse rights before publishing.

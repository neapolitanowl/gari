# Gari | Calendar, press and favourite dishes

This patch targets [main after PR #8](https://github.com/neapolitanowl/gari/pull/8). No new paid service, D1 migration, or secret is required. The deploy workflow still runs the existing database scripts. Use Node 24.

## Apply and test

Start from a clean checkout. Back up the D1 database privately before deployment. Use the patch or the complete ZIP, once. The ZIP includes hidden files inside gari/. If using it, copy its contents to the feature branch and replace both git apply lines with `git add -A`.

```sh
git switch main
git pull --ff-only
git switch -c fix/giornale
git apply --check ~/Downloads/Gari-giornale.patch
git apply --index ~/Downloads/Gari-giornale.patch
git diff --cached --check
npm test
git diff --cached --stat
```

If the patch check fails, check your local main and any changes since PR #7 before proceeding. After the tests pass and you have reviewed the changes, run

```sh
git commit -m "fix: restore calendar choices, stabilise press updates and open dish alerts directly"
git push -u origin fix/giornale
gh pr create --base main --title "Gari | Calendar controls, press refresh, Chi siamo, dish alerts and Node 24" --body-file PULL_REQUEST.md
```

After merging, run [Deploy private Gari pilot](https://github.com/neapolitanowl/gari/actions/workflows/deploy.yml) on main unless GARI_AUTO_DEPLOY already ran it. The existing workflow applies pilot.sql to gari-prova before deploying. It creates additional tables, indexes, and views. A static upload alone will miss the database changes. Check [the preview](https://gari-prova.noctuanorma.workers.dev/) in a new tab with fictional data.

## What to check on the preview

1. Open Calendario and expand Modifica disponibilità. Check all four options, even on a Monday. Choose Tutte le sere to set the default. Existing date-specific overrides remain. Solo per oggi and Solo per domani refer to Naples time. Closed days are disabled. Seleziona la data opens the browser date picker where supported. Otherwise tap the date field. Choose an open day and save, then check that the public calendar reflects it.
2. Open Recensioni e articoli. Tap Aggiorna fonti. A successful refresh can find zero new articles. Sources that time out appear by name. Old clippings remain available. Choose Più recenti or In evidenza. For incoming reviews, the star and the publication control are independent. The default order gives highest priority to staff highlights, then editorial highlights, with newer dates first within each group. Undated entries sort last within each group. Articles always use newest first.
3. Open Chi siamo. Read the three illustrated stories, then tap AIS Campania to open a local account of the dinner. An optional original source link remains inside the article. The same treatment applies to the July event when enabled. A publisher outage no longer prevents reading the story.
4. From Chi siamo, the public footer, La lavagna, and Il mio Gari, open the dish picker once. Select a current and a past dish, save when signed in, then reopen and deselect one. Direct links to #ritorni open it too. The preview includes the five historical courses. Live uses the actual catalogue. Event-only dishes join the archive, with a stable ID for future reactivation. Earlier dishes that were deleted entirely cannot be recovered. Alert delivery still depends on the existing verification, opt-in, and live messaging settings.

## Sources and deployment

- The two default WordPress sources are www.napolike.it and napolissimi.com. No setting is needed. The exact previous pair of default hosts automatically switches to the new defaults. To use a custom list set PRESS_SITES to up to four comma-separated hostnames. The value `off` stops remote press discovery. The local selection remains available. The refresh uses WordPress posts and search endpoints. It does not scrape review sites.
- Nine additional attributed review excerpts and four additional guide or first-party entries are in rassegna13.mjs. Two reviews and the Napolike guide start visible. Nello can hide them or publish the others. The original five reviews and previous press selections remain. Existing Google Places and authorised feed settings continue unchanged. Set REVIEW_FEED_URL only for a permitted HTTPS feed. Review republication permissions before going live. See TAVOLI.md for the JSON format.
- The library links to [Napolike](https://www.napolike.it/dove-mangiare-sushi-a-napoli-migliori-ristoranti-da-provare), [Gari](https://gariosteriagiappoletana.eatbu.com/?lang=it), [Napolissimi](https://napolissimi.com/gari/), [AIS Campania in May](https://www.aiscampania.it/?p=13713), [AIS Campania in July](https://www.aiscampania.it/?p=13952), and the review or guide pages shown with each entry. An external page may require its own cookies or regional access.
- All three workflows use actions/setup-node@v7.2.0 with Node 24. The prior annotation concerned the action runtime. Start a new run on the updated revision. Re-running the old commit will use its previous workflows. Do not run Deploy Gari live to test the pilot.
- If rollback is needed, restore the previous Worker version or revert the merged PR and redeploy the pilot. No schema rollback is required. The current release uses the existing choices12 table for staff highlights.

## Checks performed locally

Node test suite, mobile and desktop Chromium, dates and saved capacity overrides, direct dish selection, five languages, review ordering and moderation, real public press refresh, mocked publisher failures, and Wrangler dry runs. No GitHub push, remote D1 migration, live deployment, or customer messaging was performed.

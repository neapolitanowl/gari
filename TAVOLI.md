# Gari | Tables, guests, and publishing

This release is for [neapolitanowl/gari](https://github.com/neapolitanowl/gari) after PR #8 on main. Use Node 24. Nothing here updates the hosted site until you deploy.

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

Keep the live database separate. Follow GO-LIVE.md for live configuration. Verify D1 and the staff access secret in each environment. For rollback, restore the previous Worker version, keep the additive schema, and monitor the cleanup of short-lived data. An older Worker will not run the new cleanup. Back up before any database restoration.

## Acceptance checks with Nello

1. **Calendario** — Select an open date, set four tables of four, then choose the default for all evenings. A date override wins. Sundays and Mondays and any saved closure must be barred. Test a closure in the following month.
2. **Prenotazioni** — Confirm two separate two-person parties at 20.00. Reopen the public booking calendar. It should show two tables free at 20.00. A party of five consumes two four-seat tables. After confirming that group, times through 21.30 should be disabled, with all four tables available again at 22.00 if there are no other bookings. Test a cancellation. This assumes two-hour sittings and no table sharing. Pending requests and the waiting list take no tables. A server-side check at confirmation protects overlapping slots. Confirm the two hours with Nello before launch.
3. Select **Data della cena** and **Stato della prenotazione** together. Expand a row to see contacts, allergy notes, and linked records. Look for the same links under **Ospiti**. Shared Wi-Fi, phones, or email addresses can belong to different people. Keep separate accounts and review matches manually. Past bookings cannot supply missing network details.
4. **Lavagna e prezzi** — In preview, the five historical courses have their own controls below the regular dishes. A matching normal entry takes priority, even when removed. The historical €40 price applies to the set menu. Live uses the real menu. Review allergen groups with the kitchen for each dish and event. Missing labels always need a staff check. Never infer safety or cross-contact from a photograph.
5. Try saving and clearing dietary details in **Il mio Gari** and adding them to a single reservation. Explicit authorisation is separate for optional allergy data. Staff must obtain it for phone bookings. One-off notes expire after the day following dinner or on cancellation, with scheduled cleanup. Profile details remain until changed or removed.
6. Test a full address including town and postcode, then share a fictional reservation on a real phone. The system share sheet offers the PNG where supported. Check the image, correct restaurant name, full street address, website, and social details. The recipient app controls which attachments it accepts. Text links and manual downloads remain available.

## Social posts and reviews

Set these values in the Worker’s runtime settings. Keep tokens and keys secret. No additional paid provider is needed for the local tests.

- **Offerte ed eventi** still works manually. For Instagram connect IG_ID and IG_TOKEN. For Facebook connect FB_PAGE_ID and FB_TOKEN. Use authorised Meta accounts. Check GRAPH_VERSION against the app. Turn on the social and event services. Set SOCIAL_MODE to `tag` to limit imports to posts containing #gariweb.
- For automatic publication, post one caption on a connected page, for example `#gariweb #evento 22/01/2027 Cena di ramen | Dalle 20, 35 € a persona`. Use #offerta for a deal. Use an open future date. Each import sees a limited recent feed. Check after the hourly refresh or refresh manually. A source permalink identifies the event. Avoid advertising one event with separate automatic tags on multiple posts. A manual edit takes precedence. For other relevant posts, prepare the event from the dashboard. Use #nosito to skip a post before import. Remove an already published event from the dashboard if you delete its post. Existing notification gates still apply, including opt-in. See SERATE.md before enabling sends.
- **Recensioni e articoli** keeps the original selections. Refresh the sources and choose what to display from the incoming items. PRESS_SITES defaults to www.napolike.it,napolissimi.com. Supply up to four comma-separated public WordPress REST hosts or `off`. A blocked, incompatible, or empty search may return no items. The operator must have permission to republish excerpts.
- For an additional authorised review feed, set REVIEW_FEED_URL to an HTTPS JSON source and optionally REVIEW_FEED_TOKEN for bearer authentication. The following is a fictional format example. The provider must approve the entry for syndication, then Nello chooses visibility. The pre-existing EDITORIAL_URL feed retains its previously approved behaviour.

```json
{"entries":[{"kind":"review","approved":true,"where":"Example","who":"Demo","date":"2026-12-28","url":"https://example.org/review","text":{"it":"Test di importazione"}}]}
```

- For Google reviews, configure PLACES_KEY and PLACE_ID, verify billing and attribution, and use the Google Maps button. Visibility choices refer to the available provider subset. Text is fetched from the provider. No unrestricted third-party review scraping is included.
- The taxi estimate uses local landmarks, address lookup, and routing fallbacks. For a managed alternative add GEOAPIFY_KEY. Test your target addresses with the deployed Worker. If a point is found but directions fail, the marked rough estimate is not a driving route or a metered fare. Unrecognised addresses still need correction. Review provider terms, capacity, and address processing before production.

## Privacy and operational checks

The short booking notice links to Privacy. Staff see Cloudflare IP and approximate city when available for submitted web bookings for 24 hours. The dashboard also displays available broad region, browser and OS family, screen band, and referral category. These are separate from optional analytics. The hourly sweep removes expired network records. Confirm scheduled triggers actually run. Review backups and platform logs separately.

Before accepting real guests, document the need and lawful basis for each field, retention, permissions, access and deletion procedures, and the handling of health information. Review the notice and the checks on browser-derived data with an Italian privacy adviser. Restrict the staff role to trusted people. Rotate any Twilio credentials previously shared in chat, use fresh Worker secrets, and keep live sends disabled until tested.

## Local verification scope

The repository includes automated tests in sala12.test.mjs. Local checks also covered the pilot schema upgrade, dry-run packaging for both Workers, responsive Chromium layouts, mock feeds, and a simulated native share sheet. They do not verify real provider credentials, a real WhatsApp attachment, live routing, or a production deploy.

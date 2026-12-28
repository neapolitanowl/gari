## Changes

- Restore all four service-date choices, keep closed days visible but disabled, and protect weekly and exceptional closures on the server.
- Keep saved press clippings available if a publisher fails. Add two WordPress sources, dated and translated selections, staff highlights, and newest-first ordering.
- Redesign Chi siamo as an illustrated newspaper and open AIS dinner stories on the site.
- Open the dish picker in one tap, including current dishes, archived dishes, event specials, and the historical preview menu.
- Upgrade actions/setup-node to v7.2.0 in test, pilot, and live jobs.

## Verification

- [x] Automated tests with Node 24, including closure rules, press outages, moderation, and dish identifiers.
- [x] Chromium checks for desktop, mobile, date selection, review sorting, and saved favourites.
- [x] Local Cloudflare builds for both targets.
- [ ] Run GitHub Actions on the merged revision, then check the pilot on Nello’s phone.

No additional secret or database migration is required. See [GIORNALE.md](GIORNALE.md).

## Changes

- Group bookings by dinner date with combined status and date filters, compact details, linked guest profiles, and time-limited web request information.
- Calculate available tables across overlapping two-hour sittings, enforce capacity at confirmation, block regular and exceptional closures, and separate the calendar controls.
- Make the historical preview menu manageable. Add kitchen-reviewed allergen labels, optional guest preferences, and booking-specific notes.
- Import dated offers from authorised social feeds and moderate incoming coverage alongside existing selections.
- Expand Chi siamo, give articles a torn-paper layout, improve route fallbacks, and offer a branded booking card via native sharing.

## Verification

- [ ] Run `npm test` on Node 24. Check pilot.sql on a disposable copy of the existing schema.
- [ ] Confirm two bookings at 20.00 against four tables, fill the slot, and check availability again at 22.00.
- [ ] Check mobile filters, closures, linked profiles, allergen edits, cancellations, and the 24-hour staff access limit.
- [ ] Verify a real address, a mobile share, one test social post, and authorised review feeds in the pilot before switching on live services.

## Rollout

Use the existing pilot workflow, which applies the new D1 objects before deploying. Keep live messaging off for the pilot. Review the privacy notice and data handling before accepting real bookings. See [TAVOLI.md](TAVOLI.md) for provider settings, acceptance checks, and rollback.

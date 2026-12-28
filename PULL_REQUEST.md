## Summary

Move La sala di Nello from a modal to a responsive page. Keep the public trial available, and provide a separate manual deployment for the restaurant.

- Make the dish alert button legible, add visible logout, and link only review source and date in the carousel.
- Simplify phone requests, preserve the dashboard when closing editors, and switch each dish between active and archived states.
- Publish clear menu photos, send uncertain rows for review, and add verified, opt-in WhatsApp alerts with per-return deduplication, a hard cap, and signed STOP handling.
- Compare booking history, contacts, and short-lived network patterns for staff review. Show consent-based, interactive traffic charts.
- Add a live Worker configuration and isolated D1 setup with launch and rollback instructions in GO-LIVE.md.

## Verification

- Run `npm test` with Node 24. The provider flows use mocks.
- Check the public pages, both logouts, phone bookings, cellar, menu, and statistics on mobile and desktop.
- Run Wrangler migrations locally and dry-run both Worker configurations.
- Before launch, verify real provider access, consent, handset delivery, restaurant data, and a backup restore.

## Rollout

Merge to main and use the existing preview workflow first. Production requires a separate manual run, a fresh database, and new runtime secrets. The preview is still a trial. See GO-LIVE.md.

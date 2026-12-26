## What changes

- Adds the Italian-first restaurant site, five guest languages, the Lavagna, a trial calendar, important dates, and an Italian staff guide.
- Adds booking invitations by WhatsApp, native share sheet, copied text, or a downloadable image. Omits names, contact details, and management tokens.
- Adds attributed guest quotes, translations, a rotating carousel with arrows, a staff editor, and optional hourly Meta and editorial imports.
- Adds separate staff and guest access, optional Supabase sign-in, a message test panel for 13 scenarios, consent controls, and aggregate diagnostics.
- Includes D1 setup, offline tests, and an opt-in GitHub Actions deployment.

## How to review

1. On Node 24 run `npm test` and `npm run dev`. Use fictional details only.
2. Reject optional features, switch languages, check the top review and original text, then enable and withdraw map access.
3. Ask for a table, inspect the invite and download its card. Check the displayed request status.
4. In the guide, restore a dish, add an approved article, and preview a birthday greeting. Check the guest view in a separate browser on the deployed pilot.
5. Confirm an unauthenticated request returns 401 and the guest cannot publish content.

## Release scope

Private evaluation only. No live seat allocation, production phone verification at booking, or Google Calendar synchronisation. Payment, customer outreach, and provider accounts are outside this change. Identity, feeds, and delivery tests use local doubles. Verify live providers separately before relying on them.

## Rollback

Disable outbound messaging first. Use Workers version rollback for code. Back up D1 before changing schema and reconcile delivery receipts before restoring data. Avoid replaying sent messages.

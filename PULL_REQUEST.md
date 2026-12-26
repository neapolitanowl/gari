## Summary

Remove the browser password challenge. Serve the restaurant directly and sign in through Accedi / Registrati. Google and Facebook use local logos and configured Supabase providers. Guest profiles also work with a personal code. Anonymous test requests use separate sessions.

Nello signs in through the staff form using the existing Worker secret. The Italian dashboard provides a calendar, booking decisions, attendance, charts, guest search, account suspension and access to the Lavagna.

## Verification

- Run npm test on Node 24.
- Check the homepage in a fresh browser without credentials. Submit a trial request and ensure another browser cannot read it.
- Sign in as Nello, confirm the request, check the charts, suspend and reactivate a test profile, then log out.
- Run the existing deploy workflow on the merged main. The new tables are additive and the Worker URL stays the same.

## Limits

Trial bookings only. No live seat inventory or unverified messages to guests. Enable external identity providers separately and test redirects before use. Keep the staff secret in Cloudflare. No changes to the GitHub workflows.

## Summary

- Split photo imports, event menus, reviews, closures, service switches, and site status into dedicated staff pages. Simplify mobile navigation and use the round Gari mark as the site icon.
- Publish dated event menus with notes, a fixed price, dishes from the archive, or a photo transcription. Show the event on the homepage and tag requests from its page.
- Send one WhatsApp notification per verified, opted-in number on first publication when enabled in production. Respect STOP, unsubscribe, blocking, and the shared message cap.
- Group related contact records for staff review without changing logins. Capture short-lived booking context automatically and keep optional analytics separate.
- Add daily stacked charts, a breakdown by status, and booking drill-downs.

## Test plan

- Run `npm test` on Node 24. Apply the additive SQL and build both Worker configurations.
- Check an event from photo draft to mobile booking, date breakdown, guest grouping, logout, closures, and service switches.
- Verify a real handwritten board and one opted-in handset before enabling live messaging. See [SERATE.md](SERATE.md).

## Rollout

Use the pilot workflow first. No new pilot secrets. The live Worker has a separate D1 database and an explicit event send flag. Keep sends off during rollout.

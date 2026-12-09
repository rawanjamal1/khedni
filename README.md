# Khedni معك

**CSCI426 — Advanced Web Development · Rawan Jamal**

Khedni is a shared-ride demo for the Danniyeh–Tripoli corridor. The Passenger and Captain workspaces use the same browser-local ride and booking records.

## Run the V2 demo

```powershell
npm.cmd ci
npm.cmd run dev
```

1. Start at `/` and choose a role at `/choose-role`. A display name is sufficient for demo entry.
2. In the Captain workspace, publish a future ride from `/driver/rides/new`.
3. In the Passenger workspace, find it at `/passenger`, select seats, and submit a booking request.
4. Open `/driver/requests` to accept or reject it. After acceptance, return to `/passenger/bookings` to simulate a contactless tap or confirm cash due on ride.
5. Open the boarding pass and simulated ride tracking from the confirmed booking. The same booking is visible in the captain manifest and earnings ledger.

`/passenger/wallet` contains fictional funds and cards. `/passenger/settings` and `/driver/settings` hold local preferences. `/contact` contains the local support form and FAQ. `/about` has the corridor story. The original standalone booking preview remains available at `/passenger/preview`.

## Verify

```powershell
npm.cmd run lint
npm.cmd run test:unit
npm.cmd run build
$env:KHEDNI_TEST_PREVIEW = '1'
npm.cmd run test:v2
```

Playwright targets the installed Chrome and Edge channels. Set `KHEDNI_EXTENDED_BROWSERS=1` to include installed Playwright Firefox and WebKit. The V2 suite exercises the connected workflows and responsive layouts. The unchanged V1 regression tests belong to the archived behavior at commit `6d120da`, where `npm.cmd run test:v1` runs against the V1 routes. The V2 landing, About, role entry, ride discovery, booking, captain, and support routes intentionally replace those historical screens.

## Demo architecture

- `src/domain/booking.js` validates availability, combined seat selection, full-car eligibility, expiry, and payment transitions.
- `src/services/demo.js` applies ride, booking, wallet, journey, and support operations. `DemoProvider` persists them locally and serializes writes across tabs when browser Web Locks are available.
- Workspace routes share the context and UI components. Leaflet and the original DatePicker preview are loaded separately from the landing package. Map tiles retain OpenStreetMap attribution.

The hold windows default to ten minutes before a captain decision and five minutes after acceptance, capped by departure. Cash bookings remain cash due. A simulated digital cancellation before departure credits the demo wallet. Profiles, captain actions, tracking, payments, and support are local simulations.

## Future backend boundary

A backend adapter can keep the existing service operations and replace local persistence with an authenticated API. Publishing and captain decisions would require ride ownership. Booking and payment would require booking ownership and idempotency keys. A server transaction would validate the current seat inventory, enforce hold deadlines, and reserve or release seats atomically. A relational store is one option for those constraints. A managed backend could reduce deployment work with equivalent transactional and authorization guarantees. No backend or provider has been selected.

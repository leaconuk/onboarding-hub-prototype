# Onboarding Hub · clickable prototype

A phone-friendly, static web prototype for the case study "Reinventing Provider Onboarding".
All data is fictional. No backend, login, analytics or cookies. State lives in memory, so a page reload resets the demo.

## Screens

| Route | Screen |
|---|---|
| `#/` | Landing, scenario switch (New practice / Joining a group) |
| `#/apply` | Smart application: pre-filled data, 6 checks, 3 simulated fixes |
| `#/tracker` | Onboarding tracker: "Next day" walks the day-by-day state machine |
| `#/console` | Analyst console: exception queue, AI summary, decisions, audit log |

Opening `#/tracker` directly starts at Day 10 (the state in the deck mockup). Submitting the application starts it at Day 1.

## Run and build

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # outputs dist/
npm run preview    # serves dist/ on http://localhost:4173
```

`vite.config.ts` uses a relative base (`./`) and the app uses hash routing, so `dist/` works on any static host or sub-path with no rewrites.

## Checks

```bash
npm run preview &
node scripts/e2e.cjs http://localhost:4173/
```

Runs the full happy path at 375x812 and 1280x800, writes `screenshots/`, and fails on horizontal scroll, tap targets under 44px on phone, page errors or any non-local network request.

## Deploy (GitHub Pages)

Push to `main` of a public repo. `.github/workflows/pages.yml` builds and publishes `dist/`.
If Pages is not yet enabled, set **Settings > Pages > Source: GitHub Actions** once.

## QR code and deck

```bash
pip install qrcode pillow opencv-python-headless python-pptx
python scripts/make_qr.py https://<user>.github.io/onboarding-hub-prototype/
python scripts/insert_qr.py Provider_Onboarding_Case_Ujjval_Kapoor.pptx <user>.github.io/onboarding-hub-prototype
```

`make_qr.py` writes `qr/onboarding-hub-qr.png` (1200x1200) and `.svg`, then decodes the PNG to confirm the URL.
`insert_qr.py` replaces the `qr-placeholder` shape on slide 6 and saves `*_with_QR.pptx`. The original is never overwritten.

## Reset the demo

Reload the page, or use "Reset" on the tracker and "Reset demo" when the console queue is clear.

## Possible next steps (out of scope)

- Real CAQH, NPI registry and state board lookups
- Authentication and role-based views for practice vs health plan staff
- Persisting state, notifications by email or SMS
- A real document-reading model for certificate uploads
- Analyst console filters, bulk actions and SLA reporting

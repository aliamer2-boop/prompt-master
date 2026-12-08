# RRecovery Control Room Implementation Plan

**Goal:** Private mobile-first web app to log calls, track goals and to-dos, and see ads and review numbers.

**Architecture:** Next.js App Router in `rrecovery-control-room/`. Server actions and route handlers talk to SQLite through `@libsql/client` (local file in dev, Turso in prod). One user, signed cookie session.

**Tech Stack:** Next.js, TypeScript, @libsql/client, bcryptjs, jose, vitest, Playwright for screenshots.

**Spec:** docs/superpowers/specs/2026-12-08-rrecovery-control-room-design.md

## Global Constraints
- Irish/UK spelling, euros, DD/MM/YYYY, Europe/Dublin. No emojis or em dashes in app text.
- Secrets only in env vars. Every page and API route behind login except `/login`.
- No third-party requests (no analytics, fonts self-hosted).
- Colours: bg #0a0a0a, card #141414, border #2a2a2a, yellow #FFD400, red #E71925 warnings only, green good/done only.

## Review Focus
- Empty states (no calls, no snapshot) show sensible text, never NaN or divide by zero.
- Price left blank or caller number in odd formats (+353 87..., spaces) saves fine.
- Dates around midnight and DST use Europe/Dublin, not UTC.
- CSV export escapes commas, quotes and a leading = so spreadsheets don't run formulas.
- Wrong password repeatedly gets throttled; unauthenticated requests redirect to login.

## Tasks
1. **Scaffold, theme, DB, auth** (`lib/db.ts`, `lib/auth.ts`, `lib/format.ts`, `middleware.ts`, login page, layout with logo and nav). Tests: format helpers (Dublin date, euro), password verify, throttle.
2. **Log a call + call log** (`lib/calls.ts`, `/log`, `/calls`, one-tap status edit, filters, CSV at `/calls/export`). Tests: stats helpers, CSV escaping. Screenshots at phone size.
3. **Stats and snapshot** (`lib/stats.ts`, `lib/snapshot.ts`, `/ads`). Tests: win rate, missed, cost per real call with empty and populated data.
4. **Home** (status sentence, team tiles, numbers row).
5. **Goals and to-do** (`/goals`, `/todo`, seeds).
6. **README** with local run and deploy steps (Turso, Netlify, env vars), plus hooks note for future Google integrations.

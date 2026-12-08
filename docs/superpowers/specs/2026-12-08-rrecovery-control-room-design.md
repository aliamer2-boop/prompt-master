# RRecovery Truck Control Room: design

Private, mobile-first internal tool for a one-truck 24/7 recovery business in Naas. Used by the business manager on a phone to log calls, track goals and to-dos, and see ads and review numbers in one place.

## Goals
- Fast one-handed call logging; one-tap edit of job status.
- Honest numbers: cost per real call from logged Google ad calls, not Google conversions.
- Free to run, easy to deploy, single login, GDPR-minded.

## Non-goals
- Multi-user, roles, public pages, Google Ads or Business Profile integrations (hooks only), Google Sheet sync (dropped for now).

## Constraints
- Irish/UK spelling, euros, DD/MM/YYYY, Europe/Dublin. No emojis, no em dashes in app text.
- Secrets in env vars only. Caller numbers never leave the login or go to third parties.

## Approaches considered
1. Next.js + Turso (hosted SQLite, EU) + Netlify free. Chosen: zero local setup, free, EU data.
2. Next.js + Supabase. Rejected: free projects pause after inactivity, more than one user needs.
3. SQLite on a paid VPS. Rejected: costs money, more to maintain.

## Decisions
- Auth: one email and password, bcrypt hash in env, signed httpOnly cookie, login rate limit.
- Win rate = won / (won + lost), pending excluded. Missed calls = reason "no answer".
- Cost per real call = ad spend since snapshot date / Google ad calls logged since that date; "not enough calls yet" if none.
- Build order: login, log a call, call log; then home, goals, to-do, ads and reviews.

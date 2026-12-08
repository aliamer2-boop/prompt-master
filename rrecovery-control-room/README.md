# RRecovery Truck Control Room

Private phone-first tool for logging calls, tracking goals and to-dos, and keeping an eye on ads and reviews.

Screenshots are in `docs/screenshots/`.

## What it's made of (in plain terms)

- **Next.js**: the website and its small built-in server. One project, nothing separate to run.
- **SQLite / Turso**: where the data lives. On your own computer it's a single file called `local.db`. Live, it's a free Turso database in the EU.
- **Netlify**: free hosting that gives you an https address.
- **Login**: one email and one password. The password is never stored, only a scrambled version (a "hash") in a setting.

Nothing is sent to any other company. No tracking, no analytics, no Google fonts. Search engines are told not to index it.

---

## 1. Run it on your own computer

You need Node.js 20 or newer from https://nodejs.org (pick "LTS").

Open a terminal in the `rrecovery-control-room` folder, then:

```bash
npm install
npm run hash-password
```

It asks for a password (at least 10 characters) and prints two lines, `ADMIN_PASSWORD_HASH=...` and `SESSION_SECRET=...`.

Make a file called `.env.local` in this folder (copy `.env.example`) and fill it in:

```
ADMIN_EMAIL=your business email
ADMIN_PASSWORD_HASH=the line it printed
SESSION_SECRET=the other line it printed
```

Then:

```bash
npm run dev
```

Open http://localhost:3000 and log in. The data goes into `local.db` in this folder. Delete that file to start fresh with the seed data.

`.env.local` and `local.db` are never committed to GitHub.

Run the tests with `npm test`.

---

## 2. Put it live (free)

Do these on your RRecovery business Google/GitHub accounts, not the DCU one.

### Step A: database on Turso

1. Go to https://turso.tech and sign up (free plan, no card needed).
2. Click **Create database**. Name it `rrecovery`. For location pick **Ireland (aws-eu-west-1)**, or Frankfurt if Ireland isn't offered.
3. Open the database. Copy the **URL** (starts with `libsql://`).
4. Click **Create token** (or "Generate token"), no expiry, read and write. Copy it. Keep it somewhere safe; never paste it in a chat.

### Step B: hosting on Netlify

1. Go to https://app.netlify.com and sign up with GitHub.
2. **Add new site > Import an existing project > GitHub**, pick `prompt-master`.
3. Set:
   - **Branch to deploy**: `claude/rrecovery-truck-control-room-y3mart` (or `main` once it's merged)
   - **Base directory**: `rrecovery-control-room`
   - Leave build command and publish directory as Netlify fills them from `netlify.toml`.
4. Before deploying, open **Environment variables** and add these five:

   | Key | Value |
   |---|---|
   | `ADMIN_EMAIL` | your login email |
   | `ADMIN_PASSWORD_HASH` | from `npm run hash-password` |
   | `SESSION_SECRET` | from `npm run hash-password` |
   | `TURSO_DATABASE_URL` | the `libsql://` URL from Turso |
   | `TURSO_AUTH_TOKEN` | the token from Turso |

5. Click **Deploy**. After a couple of minutes you get an address like `something.netlify.app`. It's https by default.
6. Optional: **Domain management > Add a domain** and use `control.rrecovery.ie`. Netlify tells you the one DNS record to add where rrecovery.ie is registered.

The first time you open it, the tables and seed data are created automatically.

### Step C: put it on your phone

Open the address in Safari (iPhone) or Chrome (Android), then **Share > Add to Home Screen**. It opens like an app with the logo.

---

## 3. Day-to-day

- **Change the password**: run `npm run hash-password` again, paste the new `ADMIN_PASSWORD_HASH` into Netlify's environment variables, then **Deploys > Trigger deploy**. Changing `SESSION_SECRET` logs out every device.
- **Backups**: Export CSV from the call log whenever you like. Turso also keeps its own backups.
- **Too many wrong passwords**: 5 wrong tries locks that connection out for 15 minutes.

## 4. How the numbers work

- **Win rate**: jobs won divided by calls marked Yes or No. Pending calls are left out until you update them.
- **Missed calls**: calls marked No with the reason "No answer".
- **Cost per real call**: ad spend since the snapshot date, divided by calls you logged as "Google ad" since that date. Google's own "cost per conversion" is shown next to it for comparison, because Google counts things that aren't real calls.
- **Website tile**: the server checks rrecovery.ie answers, at most every 5 minutes.
- Dates are DD/MM/YYYY in Irish time. Date pickers follow your phone's language settings.

## 5. Plugging in Google later

Ads and review numbers are typed in by hand on the **Ads and reviews** screen for now. Everything reads the latest "snapshot" through `getLatestSnapshot()` in `lib/snapshot.ts`. A future Google Ads or Google Business Profile connection only needs to produce the same snapshot and save it with `saveSnapshot(..., "google_ads")`. No screen has to change.

## Where things are

| Path | What it does |
|---|---|
| `app/(app)/` | the screens: home, log, calls, goals, to-do, ads |
| `app/actions.ts` | everything that saves data |
| `lib/stats.ts` | win rate, cost per real call, the status sentence |
| `lib/options.ts` | the fixed choices (how they found us, etc.). Change wording here |
| `lib/db.ts` | database tables and seed data |
| `lib/auth.ts`, `middleware.ts` | login and keeping every page private |

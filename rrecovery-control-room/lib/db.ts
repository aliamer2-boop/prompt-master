import "server-only";
import { createClient, type Client } from "@libsql/client";
import { createClient as createWebClient } from "@libsql/client/web";

// Locally this is a file (local.db). Live, TURSO_DATABASE_URL points at Turso.
let client: Client | null = null;
let ready: Promise<void> | null = null;

function getClient(): Client {
  if (!client) {
    const url = process.env.TURSO_DATABASE_URL || "file:local.db";
    if (url.startsWith("file:") && process.env.NETLIFY) {
      throw new Error("TURSO_DATABASE_URL is not set. Add it in Netlify environment variables.");
    }
    const authToken = process.env.TURSO_AUTH_TOKEN || undefined;
    // Live (Turso) uses the plain web client, which works anywhere. Local file uses the native one.
    client = url.startsWith("file:") ? createClient({ url }) : createWebClient({ url, authToken });
  }
  return client;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS calls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    caller TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL,
    need TEXT NOT NULL,
    location TEXT NOT NULL DEFAULT '',
    price REAL,
    outcome TEXT NOT NULL DEFAULT 'pending',
    lost_reason TEXT,
    review_asked INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE INDEX IF NOT EXISTS calls_date ON calls(date DESC, time DESC)`,
  `CREATE TABLE IF NOT EXISTS snapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ads_status TEXT NOT NULL,
    ads_note TEXT NOT NULL DEFAULT '',
    daily_budget REAL NOT NULL,
    target_cpa REAL NOT NULL,
    since_date TEXT NOT NULL,
    conversions REAL NOT NULL,
    spend REAL NOT NULL,
    review_count INTEGER NOT NULL,
    rating REAL NOT NULL,
    source TEXT NOT NULL DEFAULT 'manual',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS goals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    horizon TEXT NOT NULL,
    title TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0,
    current REAL,
    target REAL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    due TEXT,
    done INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS login_attempts (
    ip TEXT NOT NULL,
    at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
];

async function seed(db: Client) {
  const done = await db.execute(`SELECT value FROM meta WHERE key = 'seeded'`);
  if (done.rows.length) return;
  await db.batch(
    [
      {
        sql: `INSERT INTO snapshots (ads_status, ads_note, daily_budget, target_cpa, since_date, conversions, spend, review_count, rating)
              VALUES ('paused', 'Truck off the road, oil leak', 40, 20, '2026-11-17', 15, 530, 61, 5.0)`,
        args: [],
      },
      ...[
        "Upload CRO certificate for Google Ads advertiser verification",
        "Switch ads back on once truck is fixed",
        "Appeal EU political ads flag on old paused campaign",
        "Check Search Console against 4 Dec baseline",
        "Ask every happy customer for a review",
      ].map((title) => ({ sql: `INSERT INTO todos (title) VALUES (?)`, args: [title] })),
      { sql: `INSERT INTO goals (horizon, title) VALUES ('short', 'Get the truck fixed and back on the road')`, args: [] },
      { sql: `INSERT INTO goals (horizon, title) VALUES ('short', 'Ads back on with cost per real call under €20')`, args: [] },
      { sql: `INSERT INTO goals (horizon, title, current, target) VALUES ('mid', 'Google reviews', 61, 100)`, args: [] },
      { sql: `INSERT INTO goals (horizon, title) VALUES ('long', 'Second truck on the road')`, args: [] },
      { sql: `INSERT INTO meta (key, value) VALUES ('seeded', '1')`, args: [] },
    ],
    "write",
  );
}

/** Returns the database, creating tables and seed data the first time. */
export async function db(): Promise<Client> {
  const c = getClient();
  if (!ready) {
    ready = (async () => {
      for (const sql of SCHEMA) await c.execute(sql);
      await seed(c);
    })().catch((e) => {
      ready = null;
      throw e;
    });
  }
  await ready;
  return c;
}

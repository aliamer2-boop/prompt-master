import "server-only";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { SESSION_COOKIE, SESSION_DAYS, createSessionToken, verifySessionToken } from "./session";

const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60 * 1000;

function expectedHash(): string | null {
  const b64 = process.env.ADMIN_PASSWORD_HASH;
  if (!b64) return null;
  const decoded = Buffer.from(b64, "base64").toString("utf8");
  return decoded.startsWith("$2") ? decoded : null;
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  return (h.get("x-nf-client-connection-ip") || h.get("x-forwarded-for")?.split(",")[0] || "unknown").trim();
}

export async function isThrottled(ip: string): Promise<boolean> {
  const d = await db();
  const since = Date.now() - WINDOW_MS;
  await d.execute({ sql: `DELETE FROM login_attempts WHERE at < ?`, args: [since] });
  const r = await d.execute({ sql: `SELECT COUNT(*) AS n FROM login_attempts WHERE ip = ? AND at >= ?`, args: [ip, since] });
  return Number(r.rows[0].n) >= MAX_FAILS;
}

async function recordFail(ip: string) {
  const d = await db();
  await d.execute({ sql: `INSERT INTO login_attempts (ip, at) VALUES (?, ?)`, args: [ip, Date.now()] });
}

/** Checks email and password. Always does the bcrypt work so timing gives nothing away. */
export async function checkCredentials(email: string, password: string): Promise<boolean> {
  const hash = expectedHash();
  const admin = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const pwOk = await bcrypt.compare(password, hash ?? "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvali");
  return Boolean(hash && admin && pwOk && email.trim().toLowerCase() === admin);
}

export type LoginResult = { ok: true } | { ok: false; error: string };

export async function login(email: string, password: string): Promise<LoginResult> {
  const ip = await clientIp();
  if (await isThrottled(ip)) return { ok: false, error: "Too many tries. Wait 15 minutes." };
  if (!(await checkCredentials(email, password))) {
    await recordFail(ip);
    return { ok: false, error: "Wrong email or password." };
  }
  const token = await createSessionToken((process.env.ADMIN_EMAIL || "").trim());
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  return { ok: true };
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Use at the top of every server action. Middleware also guards pages. */
export async function requireUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!(await verifySessionToken(token))) redirect("/login");
}

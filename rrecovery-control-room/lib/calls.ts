import "server-only";
import type { Row } from "@libsql/client";
import { db } from "./db";
import type { Call, CallInput } from "./types";
import { LOST_REASONS, NEEDS, OUTCOMES, SOURCES, isOneOf } from "./options";
import { isIsoDate, isTime, parseMoney } from "./format";

function toCall(r: Row): Call {
  return {
    id: Number(r.id),
    date: String(r.date),
    time: String(r.time),
    caller: String(r.caller ?? ""),
    source: r.source as Call["source"],
    need: r.need as Call["need"],
    location: String(r.location ?? ""),
    price: r.price === null ? null : Number(r.price),
    outcome: r.outcome as Call["outcome"],
    lost_reason: (r.lost_reason as Call["lost_reason"]) ?? null,
    review_asked: Number(r.review_asked) === 1,
  };
}

export type CallFilters = { from?: string; to?: string; outcome?: string; source?: string };

export async function listCalls(f: CallFilters = {}): Promise<Call[]> {
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (isIsoDate(f.from)) { where.push("date >= ?"); args.push(f.from); }
  if (isIsoDate(f.to)) { where.push("date <= ?"); args.push(f.to); }
  if (isOneOf(OUTCOMES, f.outcome)) { where.push("outcome = ?"); args.push(f.outcome!); }
  if (isOneOf(SOURCES, f.source)) { where.push("source = ?"); args.push(f.source!); }
  const sql = `SELECT * FROM calls ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY date DESC, time DESC, id DESC`;
  const r = await (await db()).execute({ sql, args });
  return r.rows.map(toCall);
}

export async function getCall(id: number): Promise<Call | null> {
  const r = await (await db()).execute({ sql: `SELECT * FROM calls WHERE id = ?`, args: [id] });
  return r.rows[0] ? toCall(r.rows[0]) : null;
}

/** Validates form data. Returns the clean call or a plain-English error. */
export function parseCallForm(fd: FormData): { ok: true; call: CallInput } | { ok: false; error: string } {
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  const date = s("date"), time = s("time");
  if (!isIsoDate(date)) return { ok: false, error: "Pick a date." };
  if (!isTime(time)) return { ok: false, error: "Pick a time." };
  const source = s("source"), need = s("need"), outcome = s("outcome") || "pending";
  if (!isOneOf(SOURCES, source)) return { ok: false, error: "Pick how they found us." };
  if (!isOneOf(NEEDS, need)) return { ok: false, error: "Pick what they wanted." };
  if (!isOneOf(OUTCOMES, outcome)) return { ok: false, error: "Pick if we got the job." };
  const priceRaw = s("price");
  const price = parseMoney(priceRaw);
  if (priceRaw && price === null) return { ok: false, error: "Price should be a number, like 120." };
  const reason = s("lost_reason");
  return {
    ok: true,
    call: {
      date,
      time,
      caller: s("caller").slice(0, 40),
      source: source as CallInput["source"],
      need: need as CallInput["need"],
      location: s("location").slice(0, 120),
      price,
      outcome: outcome as CallInput["outcome"],
      lost_reason: outcome === "no" && isOneOf(LOST_REASONS, reason) ? (reason as CallInput["lost_reason"]) : null,
      review_asked: s("review_asked") === "yes",
    },
  };
}

const cols = (c: CallInput) => [
  c.date, c.time, c.caller, c.source, c.need, c.location, c.price, c.outcome, c.lost_reason, c.review_asked ? 1 : 0,
];

export async function createCall(c: CallInput): Promise<number> {
  const r = await (await db()).execute({
    sql: `INSERT INTO calls (date, time, caller, source, need, location, price, outcome, lost_reason, review_asked)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: cols(c),
  });
  return Number(r.lastInsertRowid);
}

export async function updateCall(id: number, c: CallInput) {
  await (await db()).execute({
    sql: `UPDATE calls SET date=?, time=?, caller=?, source=?, need=?, location=?, price=?, outcome=?, lost_reason=?, review_asked=? WHERE id=?`,
    args: [...cols(c), id],
  });
}

export async function setOutcome(id: number, outcome: string) {
  if (!isOneOf(OUTCOMES, outcome)) return;
  await (await db()).execute({
    sql: `UPDATE calls SET outcome = ?, lost_reason = CASE WHEN ? = 'no' THEN lost_reason ELSE NULL END WHERE id = ?`,
    args: [outcome, outcome, id],
  });
}

export async function deleteCall(id: number) {
  await (await db()).execute({ sql: `DELETE FROM calls WHERE id = ?`, args: [id] });
}

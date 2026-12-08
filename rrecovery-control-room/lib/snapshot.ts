import "server-only";
import { db } from "./db";
import type { Snapshot } from "./types";
import { isIsoDate, parseMoney } from "./format";

/*
 * HOOK FOR LATER: ads and review numbers are typed in by hand for now.
 * To plug in Google Ads or Google Business Profile, write a function that
 * returns the same Snapshot shape and save it with saveSnapshot(..., "google_ads").
 * Every screen reads getLatestSnapshot(), so nothing else needs to change.
 */

export async function getLatestSnapshot(): Promise<Snapshot | null> {
  const r = await (await db()).execute(`SELECT * FROM snapshots ORDER BY id DESC LIMIT 1`);
  const row = r.rows[0];
  if (!row) return null;
  return {
    id: Number(row.id),
    ads_status: row.ads_status === "live" ? "live" : "paused",
    ads_note: String(row.ads_note ?? ""),
    daily_budget: Number(row.daily_budget),
    target_cpa: Number(row.target_cpa),
    since_date: String(row.since_date),
    conversions: Number(row.conversions),
    spend: Number(row.spend),
    review_count: Number(row.review_count),
    rating: Number(row.rating),
    source: String(row.source),
    created_at: String(row.created_at),
  };
}

export type SnapshotInput = Omit<Snapshot, "id" | "created_at" | "source">;

export function parseSnapshotForm(fd: FormData): { ok: true; snap: SnapshotInput } | { ok: false; error: string } {
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  const nums = {
    daily_budget: parseMoney(s("daily_budget")),
    target_cpa: parseMoney(s("target_cpa")),
    spend: parseMoney(s("spend")),
    conversions: parseMoney(s("conversions")),
    review_count: parseMoney(s("review_count")),
    rating: parseMoney(s("rating")),
  };
  for (const [k, v] of Object.entries(nums)) {
    if (v === null) return { ok: false, error: `Fill in ${k.replace("_", " ")} as a number.` };
  }
  if (nums.rating! > 5) return { ok: false, error: "Rating goes up to 5." };
  if (!isIsoDate(s("since_date"))) return { ok: false, error: "Pick the start date for spend and conversions." };
  return {
    ok: true,
    snap: {
      ads_status: s("ads_status") === "live" ? "live" : "paused",
      ads_note: s("ads_note").slice(0, 120),
      since_date: s("since_date"),
      daily_budget: nums.daily_budget!,
      target_cpa: nums.target_cpa!,
      spend: nums.spend!,
      conversions: nums.conversions!,
      review_count: Math.round(nums.review_count!),
      rating: nums.rating!,
    },
  };
}

export async function saveSnapshot(s: SnapshotInput, source = "manual") {
  await (await db()).execute({
    sql: `INSERT INTO snapshots (ads_status, ads_note, daily_budget, target_cpa, since_date, conversions, spend, review_count, rating, source)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [s.ads_status, s.ads_note, s.daily_budget, s.target_cpa, s.since_date, s.conversions, s.spend, s.review_count, s.rating, source],
  });
}

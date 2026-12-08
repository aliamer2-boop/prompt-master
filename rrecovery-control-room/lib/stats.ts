import type { Call, Snapshot } from "./types";
import { euro } from "./format";

export type Summary = {
  total: number;
  won: number;
  lost: number;
  pending: number;
  missed: number;
  winRate: number | null; // 0..100, null when nothing decided yet
  reviewAsked: number;
};

export function summarise(calls: Call[]): Summary {
  let won = 0, lost = 0, pending = 0, missed = 0, reviewAsked = 0;
  for (const c of calls) {
    if (c.outcome === "yes") won++;
    else if (c.outcome === "no") lost++;
    else pending++;
    if (c.outcome === "no" && c.lost_reason === "no_answer") missed++;
    if (c.review_asked) reviewAsked++;
  }
  const decided = won + lost;
  return {
    total: calls.length,
    won,
    lost,
    pending,
    missed,
    winRate: decided === 0 ? null : Math.round((won / decided) * 100),
    reviewAsked,
  };
}

/** Ad spend since the snapshot date divided by Google ad calls logged since then. */
export function costPerRealCall(
  snapshot: Pick<Snapshot, "spend" | "since_date"> | null,
  calls: Call[],
): { value: number | null; adCalls: number } {
  if (!snapshot) return { value: null, adCalls: 0 };
  const adCalls = calls.filter((c) => c.source === "google_ad" && c.date >= snapshot.since_date).length;
  if (adCalls === 0) return { value: null, adCalls };
  return { value: Math.round((snapshot.spend / adCalls) * 100) / 100, adCalls };
}

/** Google's own number, for comparison: spend / conversions. */
export function costPerConversion(snapshot: Pick<Snapshot, "spend" | "conversions"> | null): number | null {
  if (!snapshot || snapshot.conversions <= 0) return null;
  return Math.round((snapshot.spend / snapshot.conversions) * 100) / 100;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function statusLine(
  snapshot: Pick<Snapshot, "ads_status" | "daily_budget"> | null,
  week: Summary,
): string {
  const ads = !snapshot
    ? "No ads snapshot yet."
    : snapshot.ads_status === "live"
      ? `Ads are live at ${euro(snapshot.daily_budget)} a day.`
      : "Ads are paused.";
  let calls: string;
  if (week.total === 0) calls = "No calls logged yet this week.";
  else {
    calls = `${plural(week.total, "call", "calls")} logged this week, ${plural(week.won, "job", "jobs")} won.`;
    if (week.pending > 0) calls += ` ${week.pending} still pending.`;
  }
  return `${ads} ${calls}`;
}

// Dates are stored as Dublin local strings: date "YYYY-MM-DD", time "HH:MM".
export const TZ = "Europe/Dublin";

/** Current date and time in Dublin, whatever the server's own timezone is. */
export function dublinNow(now: Date = new Date()): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return { date: `${get("year")}-${get("month")}-${get("day")}`, time: `${get("hour")}:${get("minute")}` };
}

/** "2026-12-08" -> "08/12/2026" */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
}

/** Adds days to a "YYYY-MM-DD" string without timezone surprises. */
export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

/** Monday of the week containing the given date. */
export function startOfWeek(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Sunday
  return addDays(iso, -((dow + 6) % 7));
}

const euroFmt = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });
const euroWhole = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export function euro(n: number | null | undefined, whole = false): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "";
  if (whole || Number.isInteger(n)) return euroWhole.format(n);
  return euroFmt.format(n);
}

/** Parses a typed price like "120", "€120", "120,50". Returns null for blank or junk. */
export function parseMoney(input: unknown): number | null {
  if (typeof input !== "string") return null;
  const cleaned = input.replace(/[€\s]/g, "").replace(",", ".");
  if (cleaned === "") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
}

export function isIsoDate(s: unknown): s is string {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
}
export function isTime(s: unknown): s is string {
  return typeof s === "string" && /^\d{2}:\d{2}$/.test(s);
}

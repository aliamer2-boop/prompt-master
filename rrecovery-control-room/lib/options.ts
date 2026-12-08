// The fixed choices used across the app. Change wording here, nowhere else.

export const SOURCES = [
  { value: "google_ad", label: "Google ad" },
  { value: "google_maps", label: "Google Maps" },
  { value: "website", label: "Website" },
  { value: "word_of_mouth", label: "Word of mouth" },
  { value: "repeat", label: "Repeat customer" },
  { value: "other", label: "Other" },
] as const;

export const NEEDS = [
  { value: "breakdown", label: "Breakdown" },
  { value: "accident", label: "Accident recovery" },
  { value: "motorway", label: "Motorway" },
  { value: "van", label: "Van" },
  { value: "other", label: "Other" },
] as const;

export const OUTCOMES = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "pending", label: "Pending" },
] as const;

export const LOST_REASONS = [
  { value: "too_expensive", label: "Too expensive" },
  { value: "too_far", label: "Too far" },
  { value: "went_elsewhere", label: "Went elsewhere" },
  { value: "no_answer", label: "No answer" },
  { value: "other", label: "Other" },
] as const;

export type Source = (typeof SOURCES)[number]["value"];
export type Need = (typeof NEEDS)[number]["value"];
export type Outcome = (typeof OUTCOMES)[number]["value"];
export type LostReason = (typeof LOST_REASONS)[number]["value"];

type Opt = { value: string; label: string };
export function labelOf(list: readonly Opt[], value: string | null | undefined): string {
  if (!value) return "";
  return list.find((o) => o.value === value)?.label ?? value;
}
export function isOneOf(list: readonly Opt[], value: unknown): boolean {
  return typeof value === "string" && list.some((o) => o.value === value);
}

export const HORIZONS = [
  { value: "short", label: "Short term", sub: "Next 30 days" },
  { value: "mid", label: "Mid term", sub: "2027" },
  { value: "long", label: "Long term", sub: "By 2028" },
] as const;
export type Horizon = (typeof HORIZONS)[number]["value"];

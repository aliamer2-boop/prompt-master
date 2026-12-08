import type { Need, Outcome, Source, LostReason, Horizon } from "./options";

export type Call = {
  id: number;
  date: string;
  time: string;
  caller: string;
  source: Source;
  need: Need;
  location: string;
  price: number | null;
  outcome: Outcome;
  lost_reason: LostReason | null;
  review_asked: boolean;
};

export type CallInput = Omit<Call, "id">;

export type Snapshot = {
  id: number;
  ads_status: "live" | "paused";
  ads_note: string;
  daily_budget: number;
  target_cpa: number;
  since_date: string;
  conversions: number;
  spend: number;
  review_count: number;
  rating: number;
  source: string;
  created_at: string;
};

export type Goal = {
  id: number;
  horizon: Horizon;
  title: string;
  done: boolean;
  current: number | null;
  target: number | null;
};

export type Todo = {
  id: number;
  title: string;
  due: string | null;
  done: boolean;
};

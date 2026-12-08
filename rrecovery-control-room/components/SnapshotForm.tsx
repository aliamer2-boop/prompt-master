"use client";
import { keepValuesOnSubmit } from "@/components/useKeepForm";
import { useActionState } from "react";
import { snapshotAction } from "@/app/actions";
import type { Snapshot } from "@/lib/types";

export function SnapshotForm({ snap }: { snap: Snapshot | null }) {
  const [state, action, pending] = useActionState(snapshotAction, undefined);
  const num = (n: number | undefined) => (n === undefined ? "" : String(n));
  return (
    <form action={action} onSubmit={keepValuesOnSubmit(action)} className="stack">
      {state?.error && <div className="error" role="alert">{state.error}</div>}
      <div className="field">
        <span className="field-label">Ads status</span>
        <div className="chips two">
          {(["live", "paused"] as const).map((v) => (
            <label key={v} className={`chip ${v === "live" ? "yes" : "no"}`}>
              <input type="radio" name="ads_status" value={v} defaultChecked={(snap?.ads_status ?? "paused") === v} />
              <span>{v === "live" ? "Live" : "Paused"}</span>
            </label>
          ))}
        </div>
      </div>
      <label className="field"><span className="field-label">Note (optional)</span>
        <input type="text" name="ads_note" defaultValue={snap?.ads_note ?? ""} maxLength={120} placeholder="Why paused, what changed" /></label>
      <div className="row2">
        <label className="field"><span className="field-label">Daily budget (€)</span>
          <input type="text" inputMode="decimal" name="daily_budget" defaultValue={num(snap?.daily_budget)} /></label>
        <label className="field"><span className="field-label">Target CPA (€)</span>
          <input type="text" inputMode="decimal" name="target_cpa" defaultValue={num(snap?.target_cpa)} /></label>
      </div>
      <label className="field"><span className="field-label">Spend and conversions since</span>
        <input type="date" name="since_date" defaultValue={snap?.since_date ?? ""} /></label>
      <div className="row2">
        <label className="field"><span className="field-label">Spend (€)</span>
          <input type="text" inputMode="decimal" name="spend" defaultValue={num(snap?.spend)} /></label>
        <label className="field"><span className="field-label">Conversions</span>
          <input type="text" inputMode="decimal" name="conversions" defaultValue={num(snap?.conversions)} /></label>
      </div>
      <div className="row2">
        <label className="field"><span className="field-label">Google reviews</span>
          <input type="text" inputMode="numeric" name="review_count" defaultValue={num(snap?.review_count)} /></label>
        <label className="field"><span className="field-label">Rating</span>
          <input type="text" inputMode="decimal" name="rating" defaultValue={snap ? snap.rating.toFixed(1) : ""} /></label>
      </div>
      <button className="btn primary big" disabled={pending}>{pending ? "Saving..." : "Update snapshot"}</button>
    </form>
  );
}

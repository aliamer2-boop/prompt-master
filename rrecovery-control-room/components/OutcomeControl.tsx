import { setOutcomeAction } from "@/app/actions";
import type { Call } from "@/lib/types";
import { LOST_REASONS, labelOf } from "@/lib/options";

/** Pending calls get one-tap Won / Lost buttons. Decided calls show a coloured pill. */
export function OutcomeControl({ call }: { call: Call }) {
  if (call.outcome === "pending") {
    return (
      <div style={{ display: "flex", gap: 6 }}>
        {(["yes", "no"] as const).map((o) => (
          <form key={o} action={setOutcomeAction}>
            <input type="hidden" name="id" value={call.id} />
            <input type="hidden" name="outcome" value={o} />
            <button className={`btn sm ${o === "yes" ? "good" : "bad"}`}>{o === "yes" ? "Won" : "Lost"}</button>
          </form>
        ))}
      </div>
    );
  }
  return <OutcomePill call={call} />;
}

export function OutcomePill({ call }: { call: Call }) {
  if (call.outcome === "yes") return <span className="pill yes">Won</span>;
  if (call.outcome === "no")
    return <span className="pill no">Lost{call.lost_reason ? `: ${labelOf(LOST_REASONS, call.lost_reason).toLowerCase()}` : ""}</span>;
  return <span className="pill pending">Pending</span>;
}

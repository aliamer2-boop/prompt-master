import { listGoals } from "@/lib/planner";
import { HORIZONS } from "@/lib/options";
import { addGoalAction, deleteGoalAction, toggleGoalAction, updateGoalAction } from "@/app/actions";
import { ConfirmButton } from "@/components/ConfirmButton";
import { CheckIcon } from "@/components/Icons";
import type { Goal } from "@/lib/types";

function GoalFields({ goal, horizon }: { goal?: Goal; horizon: string }) {
  return (
    <>
      <input type="hidden" name="horizon" value={goal?.horizon ?? horizon} />
      <input type="text" name="title" placeholder="Goal" defaultValue={goal?.title ?? ""} required maxLength={160} />
      <div className="row2">
        <input type="text" inputMode="decimal" name="current" placeholder="Now (optional)" defaultValue={goal?.current ?? ""} />
        <input type="text" inputMode="decimal" name="target" placeholder="Target (optional)" defaultValue={goal?.target ?? ""} />
      </div>
    </>
  );
}

function GoalCard({ g }: { g: Goal }) {
  const hasBar = g.target !== null && g.target > 0;
  const pct = hasBar ? Math.max(0, Math.min(100, ((g.current ?? 0) / g.target!) * 100)) : 0;
  return (
    <div className={`goal ${g.done ? "done" : ""}`}>
      <div className="goal-row">
        <form action={toggleGoalAction}>
          <input type="hidden" name="id" value={g.id} />
          <button className={`tick ${g.done ? "on" : ""}`} aria-label={g.done ? "Mark not done" : "Mark done"}>
            {g.done && <CheckIcon />}
          </button>
        </form>
        <div className="goal-title">{g.title}</div>
      </div>
      {hasBar && (
        <>
          <div className={`bar ${pct >= 100 ? "full" : ""}`}><div style={{ width: `${pct}%` }} /></div>
          <div className="muted small">{g.current ?? 0} of {g.target}</div>
        </>
      )}
      <details className="edit">
        <summary>Edit</summary>
        <div className="stack">
          <form action={updateGoalAction} className="inline-form">
            <input type="hidden" name="id" value={g.id} />
            <GoalFields goal={g} horizon={g.horizon} />
            <button className="btn sm primary">Save</button>
          </form>
          <form action={deleteGoalAction}>
            <input type="hidden" name="id" value={g.id} />
            <ConfirmButton message="Delete this goal?">Delete</ConfirmButton>
          </form>
        </div>
      </details>
    </div>
  );
}

export default async function GoalsPage() {
  const goals = await listGoals();
  return (
    <>
      <div className="page-head"><h1>Goals</h1></div>
      <div className="goal-cols">
        {HORIZONS.map((h) => {
          const list = goals.filter((g) => g.horizon === h.value);
          return (
            <section key={h.value} className="card stack" style={{ gap: 12, alignContent: "start" }}>
              <div>
                <h2>{h.label}</h2>
                <div className="muted small">{h.sub}</div>
              </div>
              {list.length === 0 && <p className="muted small" style={{ margin: 0 }}>Nothing here yet.</p>}
              {list.map((g) => <GoalCard key={g.id} g={g} />)}
              <details className="edit">
                <summary>+ Add goal</summary>
                <form action={addGoalAction} className="inline-form" style={{ marginTop: 10 }}>
                  <GoalFields horizon={h.value} />
                  <button className="btn sm primary">Add</button>
                </form>
              </details>
            </section>
          );
        })}
      </div>
    </>
  );
}

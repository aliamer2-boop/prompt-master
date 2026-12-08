import { listTodos } from "@/lib/planner";
import { addTodoAction, deleteTodoAction, toggleTodoAction, updateTodoAction } from "@/app/actions";
import { ConfirmButton } from "@/components/ConfirmButton";
import { CheckIcon } from "@/components/Icons";
import { dublinNow, formatDate } from "@/lib/format";

export default async function TodoPage() {
  const todos = await listTodos();
  const today = dublinNow().date;
  const open = todos.filter((t) => !t.done).length;

  return (
    <>
      <div className="page-head">
        <h1>To-do</h1>
        <span className="muted small">{open} open</span>
      </div>

      <form action={addTodoAction} className="card inline-form" style={{ marginBottom: 20 }}>
        <input type="text" name="title" placeholder="New to-do" required maxLength={200} />
        <div className="row2">
          <label className="field"><span className="field-label">Due (optional)</span>
            <input type="date" name="due" /></label>
          <button className="btn primary" style={{ alignSelf: "end", minHeight: 52 }}>Add</button>
        </div>
      </form>

      <div className="stack" style={{ gap: 10 }}>
        {todos.map((t) => {
          const dueCls = !t.due || t.done ? "" : t.due < today ? "overdue" : t.due === today ? "today" : "";
          return (
            <div key={t.id} className={`card todo ${t.done ? "done" : ""}`}>
              <div className="todo-row">
                <form action={toggleTodoAction}>
                  <input type="hidden" name="id" value={t.id} />
                  <button className={`tick ${t.done ? "on" : ""}`} aria-label={t.done ? "Mark not done" : "Mark done"}>
                    {t.done && <CheckIcon />}
                  </button>
                </form>
                <div className="todo-title">
                  {t.title}
                  {t.due && (
                    <div className={`due ${dueCls}`}>
                      {dueCls === "overdue" ? "Overdue, was due " : dueCls === "today" ? "Due today, " : "Due "}
                      {formatDate(t.due)}
                    </div>
                  )}
                </div>
              </div>
              <details className="edit" style={{ marginTop: 8, marginLeft: 42 }}>
                <summary>Edit</summary>
                <div className="stack">
                  <form action={updateTodoAction} className="inline-form">
                    <input type="hidden" name="id" value={t.id} />
                    <input type="text" name="title" defaultValue={t.title} required maxLength={200} />
                    <input type="date" name="due" defaultValue={t.due ?? ""} />
                    <button className="btn sm primary">Save</button>
                  </form>
                  <form action={deleteTodoAction}>
                    <input type="hidden" name="id" value={t.id} />
                    <ConfirmButton message="Delete this to-do?">Delete</ConfirmButton>
                  </form>
                </div>
              </details>
            </div>
          );
        })}
      </div>
    </>
  );
}

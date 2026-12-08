import "server-only";
import { db } from "./db";
import type { Goal, Todo } from "./types";
import { HORIZONS, isOneOf } from "./options";
import { isIsoDate } from "./format";

const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));

export async function listGoals(): Promise<Goal[]> {
  const r = await (await db()).execute(`SELECT * FROM goals ORDER BY done ASC, id ASC`);
  return r.rows.map((g) => ({
    id: Number(g.id),
    horizon: g.horizon as Goal["horizon"],
    title: String(g.title),
    done: Number(g.done) === 1,
    current: num(g.current),
    target: num(g.target),
  }));
}

function parseNum(v: FormDataEntryValue | null): number | null {
  const s = String(v ?? "").trim().replace(",", ".");
  if (s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function parseGoalForm(fd: FormData) {
  const title = String(fd.get("title") ?? "").trim().slice(0, 160);
  const horizon = String(fd.get("horizon") ?? "");
  if (!title || !isOneOf(HORIZONS, horizon)) return null;
  const target = parseNum(fd.get("target"));
  const current = target === null ? null : (parseNum(fd.get("current")) ?? 0);
  return { title, horizon, current, target };
}

export async function addGoal(g: NonNullable<ReturnType<typeof parseGoalForm>>) {
  await (await db()).execute({
    sql: `INSERT INTO goals (horizon, title, current, target) VALUES (?, ?, ?, ?)`,
    args: [g.horizon, g.title, g.current, g.target],
  });
}
export async function updateGoal(id: number, g: NonNullable<ReturnType<typeof parseGoalForm>>) {
  await (await db()).execute({
    sql: `UPDATE goals SET horizon=?, title=?, current=?, target=? WHERE id=?`,
    args: [g.horizon, g.title, g.current, g.target, id],
  });
}
export async function toggleGoal(id: number) {
  await (await db()).execute({ sql: `UPDATE goals SET done = 1 - done WHERE id = ?`, args: [id] });
}
export async function deleteGoal(id: number) {
  await (await db()).execute({ sql: `DELETE FROM goals WHERE id = ?`, args: [id] });
}

export async function listTodos(): Promise<Todo[]> {
  // Open items first, dated ones by date, undated after.
  const r = await (await db()).execute(
    `SELECT * FROM todos ORDER BY done ASC, due IS NULL ASC, due ASC, id ASC`,
  );
  return r.rows.map((t) => ({
    id: Number(t.id),
    title: String(t.title),
    due: t.due ? String(t.due) : null,
    done: Number(t.done) === 1,
  }));
}
export async function addTodo(title: string, due: string) {
  const t = title.trim().slice(0, 200);
  if (!t) return;
  await (await db()).execute({
    sql: `INSERT INTO todos (title, due) VALUES (?, ?)`,
    args: [t, isIsoDate(due) ? due : null],
  });
}
export async function updateTodo(id: number, title: string, due: string) {
  const t = title.trim().slice(0, 200);
  if (!t) return;
  await (await db()).execute({
    sql: `UPDATE todos SET title = ?, due = ? WHERE id = ?`,
    args: [t, isIsoDate(due) ? due : null, id],
  });
}
export async function toggleTodo(id: number) {
  await (await db()).execute({ sql: `UPDATE todos SET done = 1 - done WHERE id = ?`, args: [id] });
}
export async function deleteTodo(id: number) {
  await (await db()).execute({ sql: `DELETE FROM todos WHERE id = ?`, args: [id] });
}

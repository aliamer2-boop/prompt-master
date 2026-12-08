"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { login, logout, requireUser } from "@/lib/auth";
import { createCall, deleteCall, parseCallForm, setOutcome, updateCall } from "@/lib/calls";
import { parseSnapshotForm, saveSnapshot } from "@/lib/snapshot";
import {
  addGoal, addTodo, deleteGoal, deleteTodo, parseGoalForm, toggleGoal, toggleTodo, updateGoal, updateTodo,
} from "@/lib/planner";

export type FormState = { error?: string } | undefined;

const refresh = () => revalidatePath("/", "layout");
const idOf = (fd: FormData) => Number(fd.get("id"));

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const r = await login(String(fd.get("email") ?? ""), String(fd.get("password") ?? ""));
  if (!r.ok) return { error: r.error };
  redirect("/");
}

export async function logoutAction() {
  await logout();
  redirect("/login");
}

export async function saveCallAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser();
  const parsed = parseCallForm(fd);
  if (!parsed.ok) return { error: parsed.error };
  const id = idOf(fd);
  let savedId: number;
  if (id > 0) {
    await updateCall(id, parsed.call);
    savedId = id;
  } else {
    savedId = await createCall(parsed.call);
  }
  refresh();
  redirect(`/calls?saved=${savedId}#call-${savedId}`);
}

export async function setOutcomeAction(fd: FormData) {
  await requireUser();
  await setOutcome(idOf(fd), String(fd.get("outcome")));
  refresh();
}

export async function deleteCallAction(fd: FormData) {
  await requireUser();
  await deleteCall(idOf(fd));
  refresh();
  redirect("/calls");
}

export async function snapshotAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser();
  const parsed = parseSnapshotForm(fd);
  if (!parsed.ok) return { error: parsed.error };
  await saveSnapshot(parsed.snap);
  refresh();
  redirect("/ads?saved=1");
}

export async function addGoalAction(fd: FormData) {
  await requireUser();
  const g = parseGoalForm(fd);
  if (g) await addGoal(g);
  refresh();
}
export async function updateGoalAction(fd: FormData) {
  await requireUser();
  const g = parseGoalForm(fd);
  if (g) await updateGoal(idOf(fd), g);
  refresh();
}
export async function toggleGoalAction(fd: FormData) {
  await requireUser();
  await toggleGoal(idOf(fd));
  refresh();
}
export async function deleteGoalAction(fd: FormData) {
  await requireUser();
  await deleteGoal(idOf(fd));
  refresh();
}

export async function addTodoAction(fd: FormData) {
  await requireUser();
  await addTodo(String(fd.get("title") ?? ""), String(fd.get("due") ?? ""));
  refresh();
}
export async function updateTodoAction(fd: FormData) {
  await requireUser();
  await updateTodo(idOf(fd), String(fd.get("title") ?? ""), String(fd.get("due") ?? ""));
  refresh();
}
export async function toggleTodoAction(fd: FormData) {
  await requireUser();
  await toggleTodo(idOf(fd));
  refresh();
}
export async function deleteTodoAction(fd: FormData) {
  await requireUser();
  await deleteTodo(idOf(fd));
  refresh();
}

"use client";
import { keepValuesOnSubmit } from "@/components/useKeepForm";
import { useActionState } from "react";
import { loginAction } from "@/app/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, undefined);
  return (
    <form action={action} onSubmit={keepValuesOnSubmit(action)} className="stack">
      {state?.error && <div className="error" role="alert">{state.error}</div>}
      <label className="field">
        <span className="field-label">Email</span>
        <input type="email" name="email" autoComplete="username" required />
      </label>
      <label className="field">
        <span className="field-label">Password</span>
        <input type="password" name="password" autoComplete="current-password" required />
      </label>
      <button className="btn primary big" disabled={pending}>{pending ? "Checking..." : "Log in"}</button>
    </form>
  );
}

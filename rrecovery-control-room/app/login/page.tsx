import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <div className="login-wrap">
      <div className="card login-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="RRecovery Truck" />
        <div style={{ textAlign: "center" }}>
          <h1>Control Room</h1>
          <p className="muted small" style={{ margin: "6px 0 0" }}>Private. Log in to continue.</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}

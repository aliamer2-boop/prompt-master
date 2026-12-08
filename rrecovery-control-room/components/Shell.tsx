import Link from "next/link";
import { logoutAction } from "@/app/actions";
import { BottomNav, TopNav } from "./Nav";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="topbar">
        <Link href="/" className="brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="RRecovery Truck" />
          <div className="brand-text">
            <strong>RRecovery Truck</strong>
            <span>Control Room</span>
          </div>
        </Link>
        <TopNav />
        <form action={logoutAction}>
          <button className="linkbtn" type="submit">Log out</button>
        </form>
      </header>
      <main className="shell">{children}</main>
      <BottomNav />
    </>
  );
}

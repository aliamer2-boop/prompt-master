"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HomeIcon, ListIcon, PlusIcon, TargetIcon, TodoIcon } from "./Icons";

const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

export function TopNav() {
  const path = usePathname();
  const links = [
    ["/", "Control room"], ["/log", "Log a call"], ["/calls", "Call log"],
    ["/goals", "Goals"], ["/todo", "To-do"], ["/ads", "Ads and reviews"],
  ];
  return (
    <nav className="topnav">
      {links.map(([href, label]) => (
        <Link key={href} href={href} className={isActive(path, href) ? "active" : ""}>{label}</Link>
      ))}
    </nav>
  );
}

export function BottomNav() {
  const path = usePathname();
  const cls = (href: string) => (isActive(path, href) ? "active" : "");
  return (
    <nav className="bottomnav" aria-label="Main">
      <Link href="/" className={cls("/")}><HomeIcon />Home</Link>
      <Link href="/calls" className={cls("/calls")}><ListIcon />Calls</Link>
      <Link href="/log" className={`log-btn ${cls("/log")}`} aria-label="Log a call"><span className="plus"><PlusIcon /></span>Log</Link>
      <Link href="/goals" className={cls("/goals")}><TargetIcon />Goals</Link>
      <Link href="/todo" className={cls("/todo")}><TodoIcon />To-do</Link>
    </nav>
  );
}

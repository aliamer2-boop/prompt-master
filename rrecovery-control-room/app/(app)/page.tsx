import Link from "next/link";
import { listCalls } from "@/lib/calls";
import { getLatestSnapshot } from "@/lib/snapshot";
import { costPerConversion, costPerRealCall, statusLine, summarise } from "@/lib/stats";
import { addDays, dublinNow, euro, formatDate, startOfWeek } from "@/lib/format";
import { checkWebsite } from "@/lib/website";

type Dot = "green" | "yellow" | "red" | "grey";

function Tile({ href, title, dot, num, text }: { href: string; title: string; dot: Dot; num: string; text: string }) {
  return (
    <Link href={href} className="card tile">
      <div className="tile-head"><span className={`dot ${dot}`} />{title}</div>
      <div className="tile-num">{num}</div>
      <div className="tile-text">{text}</div>
    </Link>
  );
}

function Num({ val, lbl, sub, tone }: { val: string; lbl: string; sub?: string; tone?: "warn" | "good" }) {
  return (
    <div className="card number">
      <div className={`val ${tone ?? ""}`}>{val}</div>
      <div className="lbl">{lbl}</div>
      {sub && <div className="sub">{sub}</div>}
    </div>
  );
}

const RANGES = { week: "This week", "30d": "Last 30 days", all: "All time" } as const;
type Range = keyof typeof RANGES;

export default async function Home({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const { range: r } = await searchParams;
  const range: Range = r === "30d" || r === "all" ? r : "week";
  const today = dublinNow().date;
  const weekStart = startOfWeek(today);

  const [all, snap, site] = await Promise.all([listCalls(), getLatestSnapshot(), checkWebsite()]);
  const week = summarise(all.filter((c) => c.date >= weekStart));
  const from = range === "week" ? weekStart : range === "30d" ? addDays(today, -29) : "";
  const inRange = summarise(from ? all.filter((c) => c.date >= from) : all);
  const pendingAll = all.filter((c) => c.outcome === "pending").length;
  const cprc = costPerRealCall(snap, all);
  const cpc = costPerConversion(snap);
  const wonWeek = all.filter((c) => c.date >= weekStart && c.outcome === "yes");
  const askedWeek = wonWeek.filter((c) => c.review_asked).length;

  const adsDot: Dot = !snap ? "grey" : snap.ads_status === "live" ? "green" : "red";
  const callDot: Dot = pendingAll > 0 ? "yellow" : week.total > 0 ? "green" : "grey";
  const reviewDot: Dot = !snap ? "grey" : wonWeek.length > askedWeek ? "yellow" : "green";

  return (
    <>
      <p className="status-line">{statusLine(snap, week)}</p>

      <section className="section">
        <div className="section-title"><span>Team</span></div>
        <div className="tiles">
          <Tile href="/ads" title="Ads" dot={adsDot}
            num={snap ? `${euro(snap.daily_budget)}/day` : "None"}
            text={!snap ? "Add a snapshot" : snap.ads_status === "live" ? "Live" : `Paused${snap.ads_note ? `. ${snap.ads_note}` : ""}`} />
          <Tile href="/ads" title="Reviews" dot={reviewDot}
            num={snap ? String(snap.review_count) : "None"}
            text={snap
              ? `${snap.rating.toFixed(1)} rating. ${wonWeek.length ? `Asked ${askedWeek} of ${wonWeek.length} won this week` : "No won jobs this week"}`
              : "Add a snapshot"} />
          <Tile href={pendingAll ? "/calls?outcome=pending" : "/calls"} title="Call log" dot={callDot}
            num={String(week.total)}
            text={pendingAll ? `This week. ${pendingAll} pending to update` : "Calls this week"} />
          <Tile href="https://rrecovery.ie" title="Website" dot={site.up ? "green" : "red"}
            num={site.up ? "Up" : "Down"}
            text={site.up ? `rrecovery.ie answered in ${site.ms} ms` : "rrecovery.ie is not answering"} />
        </div>
      </section>

      <section className="section">
        <div className="section-title">
          <span>Numbers, {RANGES[range].toLowerCase()}</span>
          <span style={{ display: "flex", gap: 12 }}>
            {(Object.keys(RANGES) as Range[]).filter((k) => k !== range).map((k) => (
              <Link key={k} href={k === "week" ? "/" : `/?range=${k}`}>{RANGES[k]}</Link>
            ))}
          </span>
        </div>
        <div className="numbers">
          <Num val={String(inRange.total)} lbl="Calls logged" />
          <Num val={String(inRange.won)} lbl="Jobs won" tone={inRange.won > 0 ? "good" : undefined} />
          <Num val={String(inRange.missed)} lbl="Missed calls" tone={inRange.missed > 0 ? "warn" : undefined} />
          <Num val={inRange.winRate === null ? "None yet" : `${inRange.winRate}%`} lbl="Win rate"
            sub={inRange.pending ? `${inRange.pending} pending not counted` : undefined} />
          <Num
            val={cprc.value === null ? "Not enough" : euro(cprc.value)}
            lbl="Cost per real call"
            tone={cprc.value !== null && snap && cprc.value > snap.target_cpa ? "warn" : cprc.value !== null ? "good" : undefined}
            sub={snap
              ? `${cprc.adCalls} ad calls since ${formatDate(snap.since_date)}. Google says ${cpc === null ? "n/a" : euro(cpc)}`
              : undefined} />
          <Num val={snap ? euro(snap.daily_budget) : "None"} lbl="Daily ad budget"
            sub={snap ? `Target CPA ${euro(snap.target_cpa)}` : undefined} />
        </div>
      </section>

      <section className="section">
        <Link href="/log" className="btn primary big">Log a call</Link>
      </section>
    </>
  );
}

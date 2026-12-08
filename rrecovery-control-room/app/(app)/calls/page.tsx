import Link from "next/link";
import { listCalls, type CallFilters } from "@/lib/calls";
import { summarise } from "@/lib/stats";
import { addDays, dublinNow, euro, formatDate, startOfWeek } from "@/lib/format";
import { NEEDS, OUTCOMES, SOURCES, labelOf } from "@/lib/options";
import { OutcomeControl } from "@/components/OutcomeControl";

type SP = Promise<Record<string, string | undefined>>;

export default async function CallsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const filters: CallFilters = { from: sp.from, to: sp.to, outcome: sp.outcome, source: sp.source };
  const calls = await listCalls(filters);
  const s = summarise(calls);
  const savedId = Number(sp.saved) || 0;
  const today = dublinNow().date;
  const qs = new URLSearchParams(
    Object.entries(filters).filter(([, v]) => v) as [string, string][],
  ).toString();

  const quick = [
    ["This week", `?from=${startOfWeek(today)}`],
    ["Last 30 days", `?from=${addDays(today, -29)}`],
    ["Pending", "?outcome=pending"],
    ["All", "?"],
  ];

  return (
    <>
      <div className="page-head">
        <h1>Call log</h1>
        <a className="btn sm" href={`/calls/export${qs ? "?" + qs : ""}`}>Export CSV</a>
      </div>

      {savedId > 0 && <div className="notice" style={{ marginBottom: 16 }}>Call saved.</div>}

      <div className="card stack" style={{ gap: 12 }}>
        <div className="chips">
          {quick.map(([label, href]) => (
            <Link key={label} href={`/calls${href}`} className="btn sm ghost">{label}</Link>
          ))}
        </div>
        <details className="edit" open={Boolean(sp.from || sp.to || sp.source || sp.outcome)}>
          <summary>Custom filter</summary>
        <form className="filters" method="get" style={{ marginTop: 12 }}>
          <label className="field"><span className="field-label">From</span>
            <input type="date" name="from" defaultValue={sp.from ?? ""} /></label>
          <label className="field"><span className="field-label">To</span>
            <input type="date" name="to" defaultValue={sp.to ?? ""} /></label>
          <label className="field"><span className="field-label">Got job</span>
            <select name="outcome" defaultValue={sp.outcome ?? ""}>
              <option value="">Any</option>
              {OUTCOMES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select></label>
          <label className="field"><span className="field-label">Found us</span>
            <select name="source" defaultValue={sp.source ?? ""}>
              <option value="">Any</option>
              {SOURCES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select></label>
          <button className="btn primary wide">Filter</button>
        </form>
        </details>
      </div>

      <p className="muted" style={{ margin: "18px 2px 12px" }}>
        {s.total === 0
          ? "No calls match."
          : `${s.total} ${s.total === 1 ? "call" : "calls"}, ${s.won} won, ${s.lost} lost, ${s.pending} pending.`}
        {s.total === 0 && !qs && <> <Link href="/log" style={{ color: "var(--yellow)" }}>Log the first one.</Link></>}
      </p>

      {/* Phone layout */}
      <div className="call-list only-narrow">
        {calls.map((c) => (
          <div key={c.id} id={`call-${c.id}`} className={`card call ${c.id === savedId ? "flash" : ""}`}>
            <div className="call-main">
              <div className="call-title">{labelOf(NEEDS, c.need)}{c.location ? `, ${c.location}` : ""}</div>
              <div className="call-meta">
                {formatDate(c.date)} {c.time} · {labelOf(SOURCES, c.source)}
                {c.caller ? ` · ${c.caller}` : ""}
                {c.review_asked ? " · Review asked" : ""}
              </div>
            </div>
            <div className="call-side">
              {c.price !== null && <span className="price">{euro(c.price)}</span>}
            </div>
            <div className="call-actions">
              <OutcomeControl call={c} />
              <Link href={`/calls/${c.id}`} className="btn sm ghost" style={{ marginLeft: "auto" }}>Edit</Link>
            </div>
          </div>
        ))}
      </div>

      {/* Wide screen layout */}
      {calls.length > 0 && (
        <div className="card only-wide" style={{ padding: 0, overflowX: "auto" }}>
          <table className="calls">
            <thead>
              <tr>
                <th>Date</th><th>Caller</th><th>Found us</th><th>Wanted</th><th>Where</th>
                <th>Quote</th><th>Job</th><th>Review</th><th></th>
              </tr>
            </thead>
            <tbody>
              {calls.map((c) => (
                <tr key={c.id} id={`row-${c.id}`}>
                  <td>{formatDate(c.date)}<div className="muted small">{c.time}</div></td>
                  <td>{c.caller}</td>
                  <td>{labelOf(SOURCES, c.source)}</td>
                  <td>{labelOf(NEEDS, c.need)}</td>
                  <td>{c.location}</td>
                  <td className="price">{euro(c.price)}</td>
                  <td className={c.outcome === "yes" ? "job-yes" : c.outcome === "no" ? "job-no" : ""}>
                    <OutcomeControl call={c} />
                  </td>
                  <td>{c.review_asked ? "Yes" : "No"}</td>
                  <td><Link href={`/calls/${c.id}`} className="btn sm ghost">Edit</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

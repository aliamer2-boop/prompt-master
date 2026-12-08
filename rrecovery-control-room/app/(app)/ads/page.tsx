import { getLatestSnapshot } from "@/lib/snapshot";
import { listCalls } from "@/lib/calls";
import { costPerConversion, costPerRealCall } from "@/lib/stats";
import { euro, formatDate } from "@/lib/format";
import { SnapshotForm } from "@/components/SnapshotForm";

export default async function AdsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const [snap, calls] = await Promise.all([getLatestSnapshot(), listCalls()]);
  const cprc = costPerRealCall(snap, calls);
  const cpc = costPerConversion(snap);
  const updated = snap ? formatDate(snap.created_at.slice(0, 10)) : "";

  return (
    <>
      <div className="page-head"><h1>Ads and reviews</h1></div>
      {saved && <div className="notice" style={{ marginBottom: 16 }}>Snapshot updated.</div>}

      {snap && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="section-title" style={{ marginBottom: 14 }}>
            <span>Current, updated {updated}</span>
            <span className={`dot ${snap.ads_status === "live" ? "green" : "red"}`} />
          </div>
          <dl className="kv">
            <dt>Ads</dt><dd>{snap.ads_status === "live" ? "Live" : "Paused"}</dd>
            <dt>Daily budget</dt><dd>{euro(snap.daily_budget)}</dd>
            <dt>Target CPA</dt><dd>{euro(snap.target_cpa)}</dd>
            <dt>Spend since {formatDate(snap.since_date)}</dt><dd>{euro(snap.spend)}</dd>
            <dt>Google conversions</dt><dd>{snap.conversions}</dd>
            <dt>Google cost per conversion</dt>
            <dd style={{ color: cpc !== null && cpc > snap.target_cpa ? "var(--red)" : undefined }}>{cpc === null ? "n/a" : euro(cpc)}</dd>
            <dt>Real ad calls logged</dt><dd>{cprc.adCalls}</dd>
            <dt>Cost per real call</dt>
            <dd style={{ color: cprc.value !== null && cprc.value > snap.target_cpa ? "var(--red)" : undefined }}>
              {cprc.value === null ? "Not enough calls yet" : euro(cprc.value)}</dd>
            <dt>Google reviews</dt><dd>{snap.review_count}</dd>
            <dt>Rating</dt><dd>{snap.rating.toFixed(1)}</dd>
          </dl>
          {cpc !== null && cpc > snap.target_cpa && (
            <p className="small" style={{ color: "#ff6b73", margin: "14px 0 0" }}>
              Google&apos;s own cost per conversion is above your {euro(snap.target_cpa)} target.
            </p>
          )}
        </div>
      )}

      <div className="card">
        <div className="section-title" style={{ marginBottom: 14 }}><span>Update snapshot</span></div>
        <SnapshotForm snap={snap} />
        <p className="muted small" style={{ marginTop: 14 }}>
          Typed in by hand for now. Google Ads and Google Business Profile can be connected later
          without changing this screen.
        </p>
      </div>
    </>
  );
}

"use client";
import { keepValuesOnSubmit } from "@/components/useKeepForm";
import { useActionState, useState } from "react";
import { saveCallAction } from "@/app/actions";
import { LOST_REASONS, NEEDS, OUTCOMES, SOURCES } from "@/lib/options";
import type { Call } from "@/lib/types";

type Opt = { value: string; label: string };

function Chips({ name, options, value, onChange, className = "", extra }: {
  name: string; options: readonly Opt[]; value: string; onChange?: (v: string) => void; className?: string;
  extra?: (v: string) => string;
}) {
  return (
    <div className={`chips ${className}`} role="radiogroup">
      {options.map((o) => (
        <label key={o.value} className={`chip ${extra ? extra(o.value) : ""}`}>
          <input type="radio" name={name} value={o.value} defaultChecked={value === o.value}
            onChange={() => onChange?.(o.value)} />
          <span>{o.label}</span>
        </label>
      ))}
    </div>
  );
}

export function CallForm({ call, defaults }: { call?: Call; defaults: { date: string; time: string } }) {
  const [state, action, pending] = useActionState(saveCallAction, undefined);
  const [outcome, setOutcome] = useState<string>(call?.outcome ?? "pending");

  return (
    <form action={action} onSubmit={keepValuesOnSubmit(action)} className="stack">
      {call && <input type="hidden" name="id" value={call.id} />}
      {state?.error && <div className="error" role="alert">{state.error}</div>}

      <div className="row2">
        <label className="field">
          <span className="field-label">Date</span>
          <input type="date" name="date" defaultValue={call?.date ?? defaults.date} required />
        </label>
        <label className="field">
          <span className="field-label">Time</span>
          <input type="time" name="time" defaultValue={call?.time ?? defaults.time} required />
        </label>
      </div>

      <label className="field">
        <span className="field-label">Caller number</span>
        <input type="tel" name="caller" inputMode="tel" autoComplete="off" placeholder="087 123 4567"
          defaultValue={call?.caller ?? ""} maxLength={40} />
      </label>

      <div className="field">
        <span className="field-label">How they found us</span>
        <Chips name="source" options={SOURCES} value={call?.source ?? ""} />
      </div>

      <div className="field">
        <span className="field-label">What they wanted</span>
        <Chips name="need" options={NEEDS} value={call?.need ?? ""} />
      </div>

      <div className="row2">
        <label className="field">
          <span className="field-label">Where</span>
          <input type="text" name="location" placeholder="Town or road" defaultValue={call?.location ?? ""} maxLength={120} />
        </label>
        <label className="field">
          <span className="field-label">Price quoted (€)</span>
          <input type="text" name="price" inputMode="decimal" placeholder="0"
            defaultValue={call?.price ?? ""} />
        </label>
      </div>

      <div className="field">
        <span className="field-label">Got the job?</span>
        <Chips name="outcome" options={OUTCOMES} value={outcome} onChange={setOutcome} className="fill"
          extra={(v) => (v === "yes" ? "yes" : v === "no" ? "no" : "")} />
      </div>

      {outcome === "no" && (
        <div className="field">
          <span className="field-label">If not, why?</span>
          <Chips name="lost_reason" options={LOST_REASONS} value={call?.lost_reason ?? ""} />
        </div>
      )}

      <div className="field">
        <span className="field-label">Asked for a review?</span>
        <Chips name="review_asked" className="two"
          options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]}
          value={call ? (call.review_asked ? "yes" : "no") : "no"}
          extra={(v) => (v === "yes" ? "yes" : "")} />
      </div>

      <div className="sticky-save">
        <button className="btn primary big" disabled={pending}>
          {pending ? "Saving..." : call ? "Save changes" : "Save call"}
        </button>
      </div>
    </form>
  );
}

"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { DIMENSIONS, monthLabel } from "@/lib/utils";
import ScorePicker from "./ScorePicker";

const EMPTY = { output_quality: 0, attendance: 0, teamwork: 0 };

export default function ReviewForm({ employee, month, existing, managerId, onSaved }) {
  const [scores, setScores] = useState(EMPTY);
  const [comment, setComment] = useState("");
  const [ai, setAi] = useState(null);
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  // Reset the form whenever the employee / month / existing review changes.
  useEffect(() => {
    setScores(existing ? {
      output_quality: existing.output_quality, attendance: existing.attendance, teamwork: existing.teamwork,
    } : EMPTY);
    setComment(existing?.comment || "");
    setAi(null); setMsg(null);
  }, [employee.id, month, existing]);

  const complete = Object.values(scores).every((v) => v > 0) && comment.trim().length >= 10;
  const stale = ai && !ai.error && ai.snap !== JSON.stringify({ scores, comment });

  async function checkWithAI() {
    setChecking(true); setAi(null);
    try {
      const res = await fetch("/api/ai/feedback", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: employee.name, scores, comment }),
      });
      const data = await res.json();
      // setAi(res.ok ? data : { error: data.error });
      setAi(res.ok ? { ...data, snap: JSON.stringify({ scores, comment }) } : { error: data.error });
    } catch { setAi({ error: "AI check is unavailable right now." }); }
    setChecking(false);
  }

  async function submit(e) {
    e.preventDefault();
    setSaving(true); setMsg(null);
    const { error } = await supabase.from("reviews").upsert(
      { employee_id: employee.id, month, ...scores, comment: comment.trim(), reviewed_by: managerId },
      { onConflict: "employee_id,month" }
    );
    setSaving(false);
    if (error) return setMsg({ type: "error", text: "Couldn't save the review. Check your connection and try again." });
    setMsg({ type: "success", text: existing ? "Review updated." : "Review submitted." });
    onSaved();
  }

  return (
    <form className="card form" onSubmit={submit}>
      <div className="form-head">
        <div><h2>{employee.name}</h2><p>{employee.title} · {monthLabel(month)}</p></div>
        {existing && <span className="chip good">Already reviewed</span>}
      </div>

      {DIMENSIONS.map((d) => (
        <ScorePicker key={d.key} label={d.label} value={scores[d.key]}
          onChange={(v) => setScores((s) => ({ ...s, [d.key]: v }))} />
      ))}

      <label className="field">
        <span>Written feedback</span>
        <textarea rows={5} value={comment} onChange={(e) => setComment(e.target.value)}
          placeholder="What went well, what to improve, and one specific example." />
      </label>

      <div className="actions">
        <button type="button" className="btn secondary" onClick={checkWithAI}
          disabled={!complete || checking}>{checking ? "Checking…" : "✦ Check with AI"}</button>
        <button className="btn primary" disabled={!complete || saving}>
          {saving ? "Saving…" : existing ? "Update review" : "Submit review"}</button>
      </div>

      {msg && <p className={`note ${msg.type}`}>{msg.text}</p>}

      {ai && (
        // <div className="ai-panel">
        <div className={`ai-panel ${stale ? "stale" : ""}`}>
          {stale && <p className="note error">You've edited the feedback since this check. Run it again to refresh.</p>}
          {ai.error ? <p className="note error">{ai.error}</p> : (
            <>
              <div className="ai-flags">
                <span className={`chip ${ai.consistent ? "good" : "low"}`}>
                  {ai.consistent ? "Scores match comment" : "Scores and comment disagree"}</span>
                <span className="chip neutral">Specificity {ai.specificity}/5</span>
              </div>
              {ai.issues?.length > 0 && <ul>{ai.issues.map((i, k) => <li key={k}>{i}</li>)}</ul>}
              <div className="suggest">
                <strong>Suggested rewrite</strong>
                <p>{ai.suggestion}</p>
                <button type="button" className="btn ghost" onClick={() => setComment(ai.suggestion)}>Use this wording</button>
              </div>
            </>
          )}
        </div>
      )}
    </form>
  );
}

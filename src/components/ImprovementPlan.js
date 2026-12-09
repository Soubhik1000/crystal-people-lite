"use client";
import { useEffect, useState } from "react";

export default function ImprovementPlan({ employee, review }) {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => { setPlan(null); setError(null); }, [employee.id, review.id]);

  async function generate() {
    setLoading(true); setError(null);
    try {
      const { output_quality, attendance, teamwork, comment, month } = review;
      const res = await fetch("/api/ai/plan", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: employee.name, title: employee.title,
          review: { month, output_quality, attendance, teamwork, comment },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setPlan(json);
    } catch (e) { setError(e.message || "Couldn't build a plan right now."); }
    setLoading(false);
  }

  return (
    <section className="card plan">
      <div className="entry-head">
        <div>
          <h2>✦ Improvement plan</h2>
          <p className="muted">This review scored below 3. Get a starting plan to discuss with {employee.name.split(" ")[0]}.</p>
        </div>
        <button className="btn secondary" onClick={generate} disabled={loading}>
          {loading ? "Building…" : plan ? "Rebuild" : "Suggest a plan"}</button>
      </div>
      {error && <p className="note error">{error}</p>}
      {plan && (
        <>
          <p><strong>Focus:</strong> {plan.focus}</p>
          <ol>{plan.actions.map((a, i) => <li key={i}>{a.action} <span className="chip neutral">{a.when}</span></li>)}</ol>
          <p className="muted">{plan.check_in}</p>
        </>
      )}
    </section>
  );
}
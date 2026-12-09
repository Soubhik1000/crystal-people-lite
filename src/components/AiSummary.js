"use client";
import { useEffect, useState } from "react";

const TREND = { improving: "↑ Improving", steady: "→ Steady", declining: "↓ Needs attention" };

export default function AiSummary({ employeeId, name, reviews }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function generate(force = false) {
    setLoading(true); setError(null);
    try {
      const res = await fetch("/api/ai/summary", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId, name, reviews, force }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setData(json); setError(null);
    } catch (e) { setError(e.message || "Summary is unavailable right now."); }
    setLoading(false);
  }

  useEffect(() => { if (reviews.length) generate(); /* eslint-disable-next-line */ }, [reviews.length]);

  if (!reviews.length) return null;
  return (
    <section className="card ai-summary">
      <div className="entry-head">
        <h2>✦ Your last 3 months, summarised</h2>
        {data && <span className={`chip ${data.trend === "improving" ? "good" : data.trend === "declining" ? "low" : "neutral"}`}>{TREND[data.trend]}</span>}
      </div>
      {loading && <p className="muted">Reading your recent reviews…</p>}
      {error && <p className="note error">{error} <button className="btn ghost" onClick={() => generate(true)}>Try again</button></p>}
      {data && (
        <>
          <p>{data.summary}</p>
          <strong>Suggested next steps</strong>
          <ul>{data.actions.map((a, i) => <li key={i}>{a}</li>)}</ul>
          <button className="btn ghost" disabled={loading} onClick={() => generate(true)}>Regenerate</button>
        </>
      )}
    </section>
  );
}
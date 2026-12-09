"use client";
import { useEffect, useRef, useState } from "react";

const SUGGESTIONS = [
  "Who hasn't been reviewed this month?",
  "Who are the lowest scorers this month?",
  "Whose scores are declining?",
  "How is the team doing overall?",
];

const TOOL_LABELS = {
  get_review_status: "Review status",
  get_lowest_scorers: "Lowest scorers",
  get_employee_history: "Employee history",
  get_team_overview: "Team overview",
  get_declining_employees: "Score changes",
};

function Rich({ text }) {
  const bold = (s) => s.split(/\*\*(.+?)\*\*/g).map((p, i) => (i % 2 ? <strong key={i}>{p}</strong> : p));
  return text.split("\n").filter(Boolean).map((line, i) =>
    /^\s*[*-]\s+/.test(line)
      ? <li key={i}>{bold(line.replace(/^\s*[*-]\s+/, ""))}</li>
      : <p key={i}>{bold(line)}</p>
  );
}

export default function HrChat() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy, open]);

  async function send(text) {
    const q = text.trim();
    if (!q || busy) return;
    const next = [...msgs, { role: "user", text: q }];
    setMsgs(next); setInput(""); setBusy(true);
    try {
      const history = next.slice(-9).map(({ role, text }) => ({ role, text }));
      const res = await fetch("/api/ai/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      const data = await res.json();
      setMsgs([...next, res.ok
        ? { role: "assistant", text: data.reply, used: [...new Set(data.used)] }
        : { role: "assistant", text: data.error, error: true }]);
    } catch {
      setMsgs([...next, { role: "assistant", text: "Couldn't reach the server. Check your connection and try again.", error: true }]);
    }
    setBusy(false);
  }

  if (!open)
    return <button className="btn primary chat-fab" onClick={() => setOpen(true)}>✦ Ask HR assistant</button>;

  return (
    <section className="card chat-panel" aria-label="HR assistant">
      <div className="chat-head">
        <strong>✦ HR assistant</strong>
        <button className="btn ghost" onClick={() => setOpen(false)} aria-label="Close">Close</button>
      </div>
      <div className="chat-body">
        {!msgs.length && (
          <div className="suggest-list">
            <p className="muted">Ask about your team's reviews, or try one of these:</p>
            {SUGGESTIONS.map((s) => <button key={s} className="btn secondary" onClick={() => send(s)}>{s}</button>)}
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={`msg ${m.role === "user" ? "user" : "bot"} ${m.error ? "err" : ""}`}>
            {m.role === "user" ? m.text : <Rich text={m.text} />}
            {m.used?.length > 0 && (
              <div className="tools">{m.used.map((t) => <span key={t} className="chip neutral">Checked: {TOOL_LABELS[t] || t}</span>)}</div>
            )}
          </div>
        ))}
        {busy && <div className="msg bot muted">Looking at the reviews…</div>}
        <div ref={endRef} />
      </div>
      <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask a question…" />
        <button className="btn primary" disabled={busy || !input.trim()}>Send</button>
      </form>
    </section>
  );
}
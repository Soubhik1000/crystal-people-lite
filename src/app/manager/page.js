"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/lib/auth";
import { average, currentMonth, initials, monthLabel, scoreTone, recentMonths } from "@/lib/utils";
import Shell from "@/components/Shell";
import ReviewForm from "@/components/ReviewForm";
import HrChat from "@/components/HrChat";
import ImprovementPlan from "@/components/ImprovementPlan";

export default function ManagerPage() {
  const user = useSession("manager");
  const [month, setMonth] = useState(currentMonth());
  const [employees, setEmployees] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    const [emp, rev] = await Promise.all([
      supabase.from("employees").select("*").order("name"),
      supabase.from("reviews").select("*").eq("month", month),
    ]);

    if (emp.error || rev.error) return setError("Couldn't load data. Check your Supabase settings.");

    // if (emp.error || rev.error) {
    //   console.error(emp.error, rev.error);
    //   return setError(`Couldn't load data: ${(emp.error || rev.error).message}`);
    // }

    setEmployees(emp.data); setReviews(rev.data); setError(null);
  }, [month]);

  useEffect(() => { if (user) load(); }, [user, load]);

  const byEmployee = useMemo(() => Object.fromEntries(reviews.map((r) => [r.employee_id, r])), [reviews]);
  const selected = employees.find((e) => e.id === selectedId);
  const pending = employees.length - reviews.length;

  if (!user) return null;
  return (
    <Shell user={user} title="Team reviews" subtitle="Score each team member once a month.">
      <div className="stats">
        <div className="card stat"><b>{reviews.length}/{employees.length}</b><span>Reviewed in {monthLabel(month)}</span></div>
        <div className="card stat"><b>{pending}</b><span>Still waiting for a review</span></div>

        {/* <label className="card stat month"><span>Review month</span>
          <input type="month" value={month} max={currentMonth()} onChange={(e) => e.target.value && setMonth(e.target.value)} /></label> */}

        <label className="card stat month"><span>Review month</span>
          <select value={month} onChange={(e) => setMonth(e.target.value)}>
            {recentMonths().map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
          </select>
        </label>
      </div>

      {error && <p className="note error">{error}</p>}

      <div className="split">
        <div className="card list">
          {!employees.length && !error && Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 52, margin: "6px 0" }} />
          ))}
          
          {employees.map((e) => {
            const r = byEmployee[e.id];
            return (
              <button key={e.id} className={`row ${selectedId === e.id ? "active" : ""}`} onClick={() => setSelectedId(e.id)}>
                <span className="avatar">{initials(e.name)}</span>
                <span className="grow"><strong>{e.name}</strong><small>{e.title}</small></span>
                {r ? <span className={`chip ${scoreTone(average(r))}`}>{average(r)}</span> : <span className="chip neutral">Pending</span>}
              </button>
            );
          })}
        </div>

        {/* {selected
          ? <ReviewForm employee={selected} month={month} existing={byEmployee[selected.id]} managerId={user.id} onSaved={load} />
          : <div className="card empty">Select a team member to start a review.</div>} */}

        {selected ? (
          <div className="stack">
            <ReviewForm employee={selected} month={month} existing={byEmployee[selected.id]} managerId={user.id} onSaved={load} />
            {byEmployee[selected.id] && average(byEmployee[selected.id]) < 3 && (
              <ImprovementPlan employee={selected} review={byEmployee[selected.id]} />
            )}
          </div>
        ) : (
          <div className="card empty">Select a team member to start a review.</div>
        )}

      </div>
      <HrChat />
    </Shell>
  );
}

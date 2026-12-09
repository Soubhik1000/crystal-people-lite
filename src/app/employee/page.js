"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/lib/auth";
import { average } from "@/lib/utils";
import Shell from "@/components/Shell";
import Timeline from "@/components/Timeline";
import AiSummary from "@/components/AiSummary";
import TrendChart from "@/components/TrendChart";

export default function EmployeePage() {
  const user = useSession("employee");
  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) return;
    supabase.from("reviews").select("*").eq("employee_id", user.id).order("month", { ascending: false })
      .then(({ data, error }) => (error ? setError("Couldn't load your reviews.") : setReviews(data)));
  }, [user]);

  if (!user) return null;
  const latest = reviews?.[0];
  const prev = reviews?.[1];
  const delta = latest && prev ? Math.round((average(latest) - average(prev)) * 10) / 10 : null;

  return (
    <Shell user={user} title={`Hi, ${user.name.split(" ")[0]}`} subtitle="Your scores and feedback, month by month.">
      {/* {error && <p className="note error">{error}</p>} */}

      {!reviews && !error && (
        <>
          <div className="skeleton" style={{ height: 96, marginBottom: 24 }} />
          <div className="skeleton" style={{ height: 160 }} />
        </>
      )}

      {reviews && (
        <>
          <div className="stats">
            <div className="card stat"><b>{latest ? average(latest) : "–"}</b><span>Latest average</span></div>
            <div className="card stat"><b>{delta === null ? "–" : delta > 0 ? `+${delta}` : delta}</b><span>Change since last month</span></div>
            <div className="card stat"><b>{reviews.length}</b><span>Reviews received</span></div>
          </div>

          {/* <AiSummary name={user.name} reviews={reviews} /> */}
          <AiSummary employeeId={user.id} name={user.name} reviews={reviews} />
          <TrendChart reviews={reviews} />

          <h2 className="section">Timeline</h2>
          <Timeline reviews={reviews} />
        </>
      )}
    </Shell>
  );
}

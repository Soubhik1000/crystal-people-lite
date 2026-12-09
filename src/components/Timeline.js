import { DIMENSIONS, average, monthLabel, scoreTone } from "@/lib/utils";

export default function Timeline({ reviews }) {
  if (!reviews.length)
    return <div className="card empty">No reviews yet. Your first monthly review will appear here.</div>;
  return (
    <ol className="timeline">
      {reviews.map((r) => (
        <li key={r.id}>
          <span className={`dot ${scoreTone(average(r))}`} />
          <div className="card entry">
            <div className="entry-head">
              <h3>{monthLabel(r.month)}</h3>
              <span className={`chip ${scoreTone(average(r))}`}>Average {average(r)}</span>
            </div>
            <div className="pills">
              {DIMENSIONS.map((d) => (
                <span key={d.key} className={`pill ${scoreTone(r[d.key])}`}>{d.label} <b>{r[d.key]}</b></span>
              ))}
            </div>
            <p className="quote">{r.comment}</p>
            <small>Reviewed {new Date(r.created_at).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}</small>
          </div>
        </li>
      ))}
    </ol>
  );
}

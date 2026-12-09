import { average, scoreTone } from "@/lib/utils";

const W = 640, H = 200, P = { l: 32, r: 16, t: 20, b: 32 };

export default function TrendChart({ reviews }) {
  const data = [...reviews].sort((a, b) => a.month.localeCompare(b.month)).slice(-12);
  if (data.length < 2) return null;

  const x = (i) => P.l + (i * (W - P.l - P.r)) / (data.length - 1);
  const y = (v) => P.t + ((5 - v) * (H - P.t - P.b)) / 4;
  const pts = data.map((r, i) => [x(i), y(average(r)), r]);
  const short = (m) => new Date(`${m}-01T00:00:00`).toLocaleDateString("en-US", { month: "short" });

  return (
    <section className="card">
      <h2>Score trend</h2>
      <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Average score by month">
        {[1, 2, 3, 4, 5].map((v) => (
          <g key={v}>
            <line x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} className="grid" />
            <text x={P.l - 8} y={y(v) + 4} textAnchor="end" className="axis">{v}</text>
          </g>
        ))}
        <polyline points={pts.map(([px, py]) => `${px},${py}`).join(" ")} className="line" />
        {pts.map(([px, py, r]) => (
          <g key={r.id}>
            <circle cx={px} cy={py} r="5" className={`pt ${scoreTone(average(r))}`} />
            <text x={px} y={py - 10} textAnchor="middle" className="val">{average(r)}</text>
            <text x={px} y={H - 10} textAnchor="middle" className="axis">{short(r.month)}</text>
          </g>
        ))}
      </svg>
    </section>
  );
}
export default function ScorePicker({ label, value, onChange }) {
  return (
    <div className="score-row">
      <span>{label}</span>
      <div className="score-pick" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} role="radio" aria-checked={value === n}
            className={value === n ? "on" : ""} onClick={() => onChange(n)}>{n}</button>
        ))}
      </div>
    </div>
  );
}

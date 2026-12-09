export const DIMENSIONS = [
  { key: "output_quality", label: "Output quality" },
  { key: "attendance", label: "Attendance" },
  { key: "teamwork", label: "Teamwork" },
];

export const currentMonth = () => new Date().toISOString().slice(0, 7);

export const monthLabel = (m) =>
  new Date(`${m}-01T00:00:00`).toLocaleDateString("en-US", { month: "long", year: "numeric" });

export const average = (r) =>
  Math.round(((r.output_quality + r.attendance + r.teamwork) / 3) * 10) / 10;

export const scoreTone = (n) => (n >= 4 ? "good" : n >= 3 ? "ok" : "low");

export const initials = (name) =>
  name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

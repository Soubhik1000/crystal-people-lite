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

export const recentMonths = (n = 12) => {
  const d = new Date();
  return Array.from({ length: n }, (_, i) => {
    const m = new Date(d.getFullYear(), d.getMonth() - i, 1);
    return `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, "0")}`;
  });
};
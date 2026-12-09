import { supabase } from "@/lib/supabase";
import { DIMENSIONS, average, currentMonth } from "@/lib/utils";

const monthParam = {
  type: "string",
  description: "Month as YYYY-MM. Omit for the current month.",
};

export const TOOL_DECLARATIONS = [
  {
    name: "get_review_status",
    description: "Lists who has been reviewed and who has not been reviewed for a month.",
    parameters: { type: "object", properties: { month: monthParam } },
  },
  {
    name: "get_lowest_scorers",
    description: "Employees with the lowest average score in a month, lowest first.",
    parameters: {
      type: "object",
      properties: { month: monthParam, limit: { type: "integer", description: "How many to return. Default 5." } },
    },
  },
  {
    name: "get_employee_history",
    description: "All monthly reviews (scores and comments) for one employee, newest first.",
    parameters: {
      type: "object",
      properties: { name: { type: "string", description: "Full or partial employee name." } },
      required: ["name"],
    },
  },
  {
    name: "get_team_overview",
    description: "Team-wide average per dimension for a month, plus how many were reviewed.",
    parameters: { type: "object", properties: { month: monthParam } },
  },
  {
    name: "get_declining_employees",
    description: "Employees whose average score dropped compared with their previous review.",
    parameters: { type: "object", properties: {} },
  },
];

const validMonth = (m) => (/^\d{4}-\d{2}$/.test(m || "") ? m : currentMonth());
const round = (n) => Math.round(n * 10) / 10;

async function getEmployees() {
  const { data, error } = await supabase.from("employees").select("*").order("name");
  if (error) throw error;
  return data;
}

async function getReviews(month) {
  let q = supabase.from("reviews").select("*");
  if (month) q = q.eq("month", month);
  const { data, error } = await q;
  if (error) throw error;
  return data;
}

export const EXECUTORS = {
  async get_review_status({ month }) {
    month = validMonth(month);
    const [emps, revs] = await Promise.all([getEmployees(), getReviews(month)]);
    const done = new Set(revs.map((r) => r.employee_id));
    return {
      month,
      reviewed: emps.filter((e) => done.has(e.id)).map((e) => e.name),
      not_reviewed: emps.filter((e) => !done.has(e.id)).map((e) => e.name),
    };
  },

  async get_lowest_scorers({ month, limit = 5 }) {
    month = validMonth(month);
    const [emps, revs] = await Promise.all([getEmployees(), getReviews(month)]);
    const names = Object.fromEntries(emps.map((e) => [e.id, e.name]));
    const rows = revs
      .map((r) => ({ name: names[r.employee_id], average: average(r), comment: r.comment }))
      .sort((a, b) => a.average - b.average)
      .slice(0, Math.min(Number(limit) || 5, 20));
    return { month, lowest: rows, total_reviewed: revs.length };
  },

  async get_employee_history({ name }) {
    const { data: found, error } = await supabase.from("employees").select("*").ilike("name", `%${name}%`);
    if (error) throw error;
    if (!found.length) return { error: `No employee matches "${name}".` };
    if (found.length > 1) return { error: "Several employees match.", matches: found.map((e) => e.name) };
    const { data, error: e2 } = await supabase
      .from("reviews").select("*").eq("employee_id", found[0].id).order("month", { ascending: false });
    if (e2) throw e2;
    return {
      employee: found[0].name, title: found[0].title,
      reviews: data.map((r) => ({
        month: r.month, output_quality: r.output_quality, attendance: r.attendance,
        teamwork: r.teamwork, average: average(r), comment: r.comment,
      })),
    };
  },

  async get_team_overview({ month }) {
    month = validMonth(month);
    const [emps, revs] = await Promise.all([getEmployees(), getReviews(month)]);
    if (!revs.length) return { month, reviewed: 0, total_employees: emps.length, note: "No reviews for this month." };
    const averages = {};
    DIMENSIONS.forEach((d) => {
      averages[d.key] = round(revs.reduce((s, r) => s + r[d.key], 0) / revs.length);
    });
    return { month, reviewed: revs.length, total_employees: emps.length, averages };
  },

  async get_declining_employees() {
    const [emps, revs] = await Promise.all([getEmployees(), getReviews()]);
    const result = [];
    for (const e of emps) {
      const mine = revs.filter((r) => r.employee_id === e.id).sort((a, b) => b.month.localeCompare(a.month));
      if (mine.length < 2) continue;
      const change = round(average(mine[0]) - average(mine[1]));
      if (change < 0) {
        result.push({ name: e.name, from: average(mine[1]), to: average(mine[0]), change, latest_month: mine[0].month });
      }
    }
    return { declining: result.sort((a, b) => a.change - b.change) };
  },
};
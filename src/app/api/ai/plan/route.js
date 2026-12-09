import { NextResponse } from "next/server";
import { askGemini } from "@/lib/gemini";

const SYSTEM = `You are an HR coach helping a manager support a low-scoring employee.
Scores are 1-5 (5 best). Return ONLY JSON:
{"focus": string, "actions": [{"action": string, "when": string}], "check_in": string}
- focus: the main area to improve, one sentence, based on the lowest dimension(s).
- actions: exactly 3 concrete, measurable actions for the employee and manager, each with a timeframe such as "this week" or "within 30 days".
- check_in: one sentence on how to measure progress at the next review.
Use only the data given. Do not invent incidents.`;

export async function POST(req) {
  try {
    const { name, title, review } = await req.json();
    const result = await askGemini({
      system: SYSTEM, json: true,
      prompt: `Employee: ${name} (${title})\nReview: ${JSON.stringify(review)}`,
    });
    return NextResponse.json(result);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "The AI is busy right now. Please try again in a moment." }, { status: 500 });
  }
}
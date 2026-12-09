import { NextResponse } from "next/server";
import { askGemini } from "@/lib/gemini";

const SYSTEM = `You summarise an employee's recent performance reviews in plain English.
Scores are 1-5. Return ONLY JSON: {"trend": "improving"|"steady"|"declining", "summary": string, "actions": string[]}.
- summary: 2-3 sentences, addressed to the employee ("you"), based only on the data.
- actions: 2-3 concrete improvement actions, focused on the lowest-scoring dimension. Encouraging tone.`;

export async function POST(req) {
  try {
    const { name, reviews } = await req.json();
    const recent = reviews.slice(0, 3).map((r) => ({
      month: r.month, output_quality: r.output_quality,
      attendance: r.attendance, teamwork: r.teamwork, comment: r.comment,
    }));
    const result = await askGemini({
      system: SYSTEM, json: true,
      prompt: `Employee: ${name}\nLast reviews (newest first): ${JSON.stringify(recent)}`,
    });
    return NextResponse.json(result);
  } catch (e) {
    // return NextResponse.json({ error: "Summary is unavailable right now." }, { status: 500 });

    // console.error(e);
    // return NextResponse.json({ error: e.message }, { status: 500 });

    return NextResponse.json({ error: "The AI is busy right now. Please try again in a moment." }, { status: 500 });
  }
}

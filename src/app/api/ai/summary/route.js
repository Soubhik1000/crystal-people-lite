import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { askGemini } from "@/lib/gemini";
import { supabase } from "@/lib/supabase";

const SYSTEM = `You summarise an employee's recent performance reviews in plain English.
Scores are 1-5. Return ONLY JSON: {"trend": "improving"|"steady"|"declining", "summary": string, "actions": string[]}.
- summary: 2-3 sentences, addressed to the employee ("you"), based only on the data.
- actions: 2-3 concrete improvement actions, focused on the lowest-scoring dimension. Encouraging tone.`;

export async function POST(req) {
  try {
    const { employeeId, name, reviews, force } = await req.json();
    const recent = reviews.slice(0, 3).map((r) => ({
      month: r.month, output_quality: r.output_quality,
      attendance: r.attendance, teamwork: r.teamwork, comment: r.comment,
    }));
    const signature = createHash("sha1").update(JSON.stringify(recent)).digest("hex");

    if (!force) {
      const { data: cached } = await supabase
        .from("ai_summaries").select("*").eq("employee_id", employeeId).maybeSingle();
      if (cached?.signature === signature) {
        return NextResponse.json({ trend: cached.trend, summary: cached.summary, actions: cached.actions });
      }
    }

    const result = await askGemini({
      system: SYSTEM, json: true,
      prompt: `Employee: ${name}\nLast reviews (newest first): ${JSON.stringify(recent)}`,
    });
    // A failed cache write should never break the response.
    await supabase.from("ai_summaries").upsert({
      employee_id: employeeId, signature,
      trend: result.trend, summary: result.summary, actions: result.actions,
    });
    return NextResponse.json(result);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "The AI is busy right now. Please try again in a moment." }, { status: 500 });
  }
}
import { NextResponse } from "next/server";
import { askGemini } from "@/lib/gemini";

const SYSTEM = `You are an HR writing coach reviewing a manager's monthly performance review.
Scores are 1-5 (5 best) for output quality, attendance, teamwork.
Return ONLY JSON: {"consistent": boolean, "issues": string[], "specificity": 1-5, "suggestion": string}.
- consistent: false if the comment contradicts the scores (e.g. high scores but the comment describes problems, or the reverse).
- issues: short, concrete problems (max 3). Empty if none.
- specificity: how specific/actionable the comment is (1 = vague like "good job").
- suggestion: a rewritten version of the comment, 2-3 sentences, specific and constructive, keeping the manager's facts and adding NO invented facts. Use [add example] placeholders where detail is missing.`;

export async function POST(req) {
  try {
    const { name, scores, comment } = await req.json();
    const result = await askGemini({
      system: SYSTEM, json: true,
      prompt: `Employee: ${name}\nScores: ${JSON.stringify(scores)}\nComment: "${comment}"`,
    });
    return NextResponse.json(result);
  } catch (e) {
    // return NextResponse.json({ error: "AI check is unavailable right now." }, { status: 500 });

    // console.error(e);
    // return NextResponse.json({ error: e.message }, { status: 500 });
    
    return NextResponse.json({ error: "The AI is busy right now. Please try again in a moment." }, { status: 500 });
  }
}

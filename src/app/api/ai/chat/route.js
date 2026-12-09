import { NextResponse } from "next/server";
import { callGemini } from "@/lib/gemini";
import { TOOL_DECLARATIONS, EXECUTORS } from "@/lib/hrTools";
import { currentMonth } from "@/lib/utils";

const system = () => `You are the HR assistant inside Crystal People, a monthly performance review tool for a team of 20.
The current month is ${currentMonth()}. Scores run from 1 to 5 (5 is best) for output quality, attendance and teamwork.
Always call the tools to get data. Never guess or invent names or numbers. If the data is missing, say so plainly.
Keep answers short and in plain English, using short bullet lists for groups of people.
Only answer questions about the team's performance reviews.`;

export async function POST(req) {
  try {
    const { messages } = await req.json();
    const contents = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.text }],
    }));
    const used = [];

    for (let step = 0; step < 5; step++) {
      const data = await callGemini({
        systemInstruction: { parts: [{ text: system() }] },
        contents,
        tools: [{ functionDeclarations: TOOL_DECLARATIONS }],
        generationConfig: { temperature: 0.2 },
      });
      const content = data?.candidates?.[0]?.content;
      const calls = content?.parts?.filter((p) => p.functionCall) || [];

      if (!calls.length) {
        const reply = content?.parts?.map((p) => p.text || "").join("").trim();
        return NextResponse.json({ reply: reply || "I couldn't find an answer to that.", used });
      }

      contents.push(content);
      const responses = [];
      for (const { functionCall } of calls) {
        const { name, args } = functionCall;
        used.push(name);
        let result;
        try {
          const run = EXECUTORS[name];
          result = run ? await run(args || {}) : { error: "Unknown tool." };
        } catch (e) {
          console.error(e);
          result = { error: "Could not read the data." };
        }
        responses.push({ functionResponse: { name, response: { result } } });
      }
      contents.push({ role: "user", parts: responses });
    }
    return NextResponse.json({ reply: "That needed too many steps. Try asking it in a simpler way.", used });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "The AI is busy right now. Please try again in a moment." }, { status: 500 });
  }
}
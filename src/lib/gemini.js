const BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Low-level call with retry + model fallback. Server-side only.
export async function callGemini(body) {
  const models = [
    process.env.GEMINI_MODEL || "gemini-flash-lite-latest",
    process.env.GEMINI_FALLBACK_MODEL || "gemini-2.5-flash",
  ];
  let lastError;
  for (const model of models) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await fetch(`${BASE}/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-goog-api-key": process.env.GEMINI_API_KEY },
        body: JSON.stringify(body),
      });
      if (res.ok) return res.json();
      const text = await res.text();
      lastError = new Error(`Gemini ${res.status}: ${text.slice(0, 300)}`);
      if (![429, 500, 503].includes(res.status)) throw lastError;
      await sleep(700 * (attempt + 1));
    }
  }
  throw lastError;
}

export async function askGemini({ system, prompt, json = false }) {
  const data = await callGemini({
    systemInstruction: system ? { parts: [{ text: system }] } : undefined,
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.4, ...(json ? { responseMimeType: "application/json" } : {}) },
  });
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";
  if (!json) return text.trim();
  return JSON.parse(text.replace(/```json|```/g, "").trim());
}
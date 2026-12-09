// Server-side only. The API key never reaches the browser.
const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

// export async function askGemini({ system, prompt, json = false }) {
//   const model = process.env.GEMINI_MODEL || "gemini-flash-lite-latest";
//   const res = await fetch(`${BASE}/${model}:generateContent`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json", "X-goog-api-key": process.env.GEMINI_API_KEY },
//     body: JSON.stringify({
//       systemInstruction: system ? { parts: [{ text: system }] } : undefined,
//       contents: [{ parts: [{ text: prompt }] }],
//       generationConfig: {
//         temperature: 0.4,
//         ...(json ? { responseMimeType: "application/json" } : {}),
//       },
//     }),
//   });

//   // if (!res.ok) throw new Error(`Gemini error ${res.status}`);

//   if (!res.ok) {
//     const body = await res.text();
//     throw new Error(`Gemini ${res.status}: ${body.slice(0, 300)}`);
//   }

//   const data = await res.json();
//   const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";
//   if (!json) return text.trim();
//   return JSON.parse(text.replace(/```json|```/g, "").trim());
// }


const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function askGemini({ system, prompt, json = false }) {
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
        body: JSON.stringify({
          systemInstruction: system ? { parts: [{ text: system }] } : undefined,
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.4,
            ...(json ? { responseMimeType: "application/json" } : {}),
          },
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";
        if (!json) return text.trim();
        return JSON.parse(text.replace(/```json|```/g, "").trim());
      }

      const body = await res.text();
      lastError = new Error(`Gemini ${res.status}: ${body.slice(0, 300)}`);
      if (![429, 500, 503].includes(res.status)) throw lastError; // real error: don't retry
      await sleep(700 * (attempt + 1)); // busy: wait, then retry
    }
  }
  throw lastError;
}
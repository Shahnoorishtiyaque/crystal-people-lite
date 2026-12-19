function buildPrompt(body) {
  if (body.action === "coach_review") {
    return `You are an operations HR coach at Crystal Group, an Indian cold-chain logistics & warehouse company.
A manager is writing a monthly performance check-in for ${body.employeeName} (${body.employeeRole}).
Scores (1 to 5 scale):
- Output Quality: ${body.outputQuality}/5
- Attendance: ${body.attendance}/5
- Teamwork: ${body.teamwork}/5
Manager's draft comment: "${body.draftComment}"

Return ONLY valid JSON (no markdown fences) with this exact shape:
{
  "alignmentStatus": "aligned" | "warning",
  "alignmentNote": "1 short sentence explaining if the scores match the draft comment, or flagging any contradiction/vagueness",
  "refinedComment": "A clear, respectful, specific 2-3 sentence monthly review comment grounded strictly in the manager's notes and scores without inventing facts."
}`;
  }

  if (body.action === "team_pulse") {
    return `You are an operations advisor at Crystal Group (cold-chain warehouses).
Analyze the ${body.monthLabel} performance check-ins (${body.reviews.length} of ${body.totalTeamSize} employees reviewed so far):
${JSON.stringify(body.reviews)}

Return ONLY valid JSON (no markdown fences) with this exact shape:
{
  "headline": "1 crisp sentence summarizing overall team health this month",
  "topStrength": "1 sentence on the strongest dimension or team highlight",
  "attentionArea": "1 sentence highlighting any low-score pattern or specific follow-up needed",
  "nextActions": ["Actionable step 1 for the manager", "Actionable step 2 for the manager"]
}`;
  }

  if (body.action === "translate_feedback") {
    const lang =
      body.targetLanguage === "Bengali"
        ? "Bengali"
        : body.targetLanguage === "English"
          ? "English"
          : "Hindi";
    return `You are a translator for Crystal Group, a cold-chain logistics company in Kolkata, India.
Translate the following manager performance feedback accurately and naturally into clear, everyday ${lang} suitable for warehouse & operations staff. Keep numbers, scores, and names accurate. Do not add extra advice or change meaning.

Feedback: "${body.text}"

Return ONLY valid JSON (no markdown fences) with this exact shape:
{
  "translatedText": "The translated feedback in ${lang}"
}`;
  }

  const lang =
    body.targetLanguage === "Bengali"
      ? "Bengali"
      : body.targetLanguage === "Hindi"
        ? "Hindi"
        : "English";

  return `You are a supportive career & operations coach at Crystal Group (cold-chain logistics).
Summarize the monthly check-in history for ${body.employeeName} (${body.employeeRole}) from oldest to newest:
${JSON.stringify(body.reviews)}

Write all three output values in clear, natural, everyday ${lang} suitable for warehouse & operations staff. Keep numbers and scores accurate.

Return ONLY valid JSON (no markdown fences) with this exact shape:
{
  "trajectorySummary": "2 concise sentences describing how scores and feedback evolved over these months",
  "biggestStrength": "1 short sentence on their most consistent or improved area",
  "nextMonthGoal": "1 practical, concrete focus area for next month"
}`;
}

async function callGemini(prompt, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }
  return text;
}

async function callGroq(prompt, apiKey) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-120b",
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "Always respond with valid JSON only." },
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error("Groq returned an empty response.");
  }
  return text;
}

function parseJsonSafely(raw) {
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  return JSON.parse(cleaned);
}

export async function handleAIRequest(body, env) {
  const validActions = [
    "coach_review",
    "team_pulse",
    "employee_trajectory",
    "translate_feedback",
  ];

  if (!body || !validActions.includes(body.action)) {
    return { status: 400, payload: { error: "Invalid AI action requested." } };
  }

  const geminiKey = env.GEMINI_API_KEY?.trim();
  const groqKey = env.GROQ_API_KEY?.trim();

  if (!geminiKey && !groqKey) {
    return {
      status: 503,
      payload: {
        error:
          "No free AI API key configured. Add GEMINI_API_KEY (from Google AI Studio) or GROQ_API_KEY to .env.local.",
      },
    };
  }

  try {
    const prompt = buildPrompt(body);
    let rawResponse;
    let provider;

    if (geminiKey && !geminiKey.includes("your-free-gemini")) {
      rawResponse = await callGemini(prompt, geminiKey);
      provider = "Gemini 2.5 Flash";
    } else if (groqKey) {
      rawResponse = await callGroq(prompt, groqKey);
      provider = "Groq GPT-OSS 120B";
    } else {
      return {
        status: 503,
        payload: {
          error:
            "Placeholder API key detected. Replace GEMINI_API_KEY in .env.local with a real key from aistudio.google.com.",
        },
      };
    }

    const parsed = parseJsonSafely(rawResponse);
    return { status: 200, payload: { provider, data: parsed } };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected AI error";
    return { status: 500, payload: { error: message } };
  }
}

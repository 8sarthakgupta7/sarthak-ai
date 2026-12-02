export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { input, language = "english" } = req.body || {};

  if (!input || !input.trim()) {
    return res.status(400).json({ error: "Problem description is required." });
  }

  const apiKey = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Server API key is not configured." });
  }

  const langInstruction =
    language === "hindi"
      ? "Write summary, resource names/descriptions, and message in simple Hindi (Devanagari script). Keep JSON keys, resource types, and sdgs array values strictly in English."
      : "Write summary, resource descriptions, and message in simple English.";

  const prompt = `You are SarthakAI, an AI assistant that helps people in India find the right government schemes, NGOs, and resources based on their problems.

A user has described their problem: "${input.trim()}"

${langInstruction}

Analyze this and respond in this EXACT JSON format (no extra text, no markdown):
{
  "summary": "One sentence summary of the user's main problem",
  "sdgs": ["poverty"],
  "resources": [
    {"type": "Government Scheme", "name": "Scheme name", "description": "How it helps"},
    {"type": "NGO Support", "name": "Type of NGO", "description": "How it helps"},
    {"type": "Next Step", "name": "Action to take", "description": "What to do immediately"}
  ],
  "message": "A warm, helpful 2-3 sentence message to the user"
}

For sdgs array, pick 1-3 from: poverty, hunger, health, education, gender, work, community`;

  try {
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-120b",
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" },
        }),
      },
    );

    const data = await response.json();
    if (!response.ok) {
      return res
        .status(response.status)
        .json({ error: data.error?.message || "Groq API error" });
    }

    const text = data.choices[0].message.content;
    const cleaned = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    return res.status(200).json(parsed);
  } catch (err) {
    return res
      .status(500)
      .json({ error: err.message || "Internal server error" });
  }
}

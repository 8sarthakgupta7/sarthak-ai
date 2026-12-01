import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

const sdgMap = {
  poverty: {
    sdg: "SDG 1",
    title: "No Poverty",
    emoji: "🔴",
    color: "bg-red-50 border-red-200 hover:bg-red-100",
    path: "/sdg1",
  },
  hunger: {
    sdg: "SDG 2",
    title: "Zero Hunger",
    emoji: "🟡",
    color: "bg-yellow-50 border-yellow-200 hover:bg-yellow-100",
    path: "/sdg2",
  },
  health: {
    sdg: "SDG 3",
    title: "Good Health",
    emoji: "🔵",
    color: "bg-blue-50 border-blue-200 hover:bg-blue-100",
    path: "/sdg3",
  },
  education: {
    sdg: "SDG 4",
    title: "Quality Education",
    emoji: "🟣",
    color: "bg-purple-50 border-purple-200 hover:bg-purple-100",
    path: "/sdg4",
  },
  gender: {
    sdg: "SDG 5",
    title: "Gender Equality",
    emoji: "🩷",
    color: "bg-pink-50 border-pink-200 hover:bg-pink-100",
    path: "/sdg5",
  },
  work: {
    sdg: "SDG 8",
    title: "Decent Work",
    emoji: "🟢",
    color: "bg-green-50 border-green-200 hover:bg-green-100",
    path: "/sdg8",
  },
  community: {
    sdg: "SDG 11",
    title: "Sustainable Cities",
    emoji: "🟠",
    color: "bg-orange-50 border-orange-200 hover:bg-orange-100",
    path: "/sdg11",
  },
};

const exampleProblems = [
  "My family has very low income and we need financial assistance",
  "My daughter wants to study but we can't afford coaching",
  "I need affordable healthcare for my elderly mother",
  "I am a farmer looking for government subsidies",
  "I want to report a broken road in my locality",
  "I need help finding a job after completing my degree",
];

function AIAssistant() {
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState("english");
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const location = useLocation();

  useEffect(() => {
    if (location.state?.initialProblem) {
      setInput(location.state.initialProblem);
    }
  }, [location.state]);

  const startVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Voice input is only supported in Chrome or Edge browsers.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === "hindi" ? "hi-IN" : "en-IN";
    recognition.interimResults = false;

    recognition.onstart = () => {
      setListening(true);
      setError(null);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) => (prev ? prev + " " + transcript : transcript));
    };

    recognition.onerror = () => {
      setError("Could not hear clearly. Please try speaking again.");
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.start();
  };

  const analyzeProblem = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    const apiKey = import.meta.env.VITE_GROQ_API_KEY;
    if (!apiKey) {
      setError(
        "Groq API key is missing. Add VITE_GROQ_API_KEY to your .env file.",
      );
      setLoading(false);
      return;
    }

    const langInstruction =
      language === "hindi"
        ? "Write summary, resource names/descriptions, and message in simple Hindi (Devanagari script). Keep JSON keys, resource types, and sdgs array values strictly in English."
        : "Write summary, resource descriptions, and message in simple English.";

    const prompt = `You are SarthakAI, an AI assistant that helps people in India find the right government schemes, NGOs, and resources based on their problems.

A user has described their problem: "${input}"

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
        throw new Error(data.error?.message || "API Error");
      }

      const text = data.choices[0].message.content;
      const cleaned = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      setResult(parsed);
    } catch (err) {
      console.error("Error:", err);
      setError("Something went wrong: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const shareOnWhatsApp = () => {
    if (!result) return;
    const resourcesText = (result.resources || [])
      .map((r, i) => `${i + 1}. *${r.type}:* ${r.name} — ${r.description}`)
      .join("\n");

    const text = `🌍 *SarthakAI Recommendation*\n\n${result.message}\n\n*Recommended Resources:*\n${resourcesText}`;
    window.open(
      "https://wa.me/?text=" + encodeURIComponent(text),
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-green-700 text-white py-16 px-4 text-center">
        <div className="text-5xl mb-4">🤖</div>
        <h1 className="text-4xl font-bold mb-4">AI Assistant</h1>
        <p className="text-blue-100 text-lg max-w-xl mx-auto">
          Describe your problem in your own words or speak directly. Our AI will
          identify your needs and connect you to the right resources.
        </p>
      </section>

      <section className="py-12 px-4 max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-xl font-bold text-blue-900">
                What problem are you facing?
              </h2>
              <p className="text-gray-500 text-sm">
                Type or speak in English / Hinglish / Hindi.
              </p>
            </div>

            {/* Language Toggle */}
            <div className="flex bg-gray-100 rounded-xl p-1 w-fit">
              <button
                type="button"
                onClick={() => setLanguage("english")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  language === "english"
                    ? "bg-white text-blue-900 shadow-sm"
                    : "text-gray-500"
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage("hindi")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  language === "hindi"
                    ? "bg-white text-blue-900 shadow-sm"
                    : "text-gray-500"
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>

          <div className="relative mb-4">
            <textarea
              rows={4}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. My family is very poor and my children are not able to go to school..."
              className="w-full px-4 py-3 pr-14 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all text-sm resize-none"
            />
            <button
              type="button"
              onClick={startVoiceInput}
              title="Speak your problem"
              className={`absolute right-3 bottom-3 w-10 h-10 rounded-full flex items-center justify-center text-lg transition-all shadow-sm ${
                listening
                  ? "bg-red-500 text-white animate-pulse"
                  : "bg-blue-50 text-blue-900 hover:bg-blue-100"
              }`}
            >
              🎤
            </button>
          </div>

          {listening && (
            <p className="text-xs text-red-600 font-medium mb-3">
              🔴 Listening... speak now
            </p>
          )}

          <button
            onClick={analyzeProblem}
            disabled={loading || !input.trim()}
            className="w-full bg-gradient-to-r from-blue-900 to-green-700 text-white py-4 rounded-xl font-semibold text-base hover:opacity-90 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading
              ? "🔄 Analyzing your problem..."
              : "🤖 Analyze & Find Resources"}
          </button>
        </div>

        {!result && !loading && (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 mb-8">
            <h3 className="font-bold text-blue-900 mb-4">
              💡 Try these examples:
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {exampleProblems.map((problem, i) => (
                <button
                  key={i}
                  onClick={() => setInput(problem)}
                  className="text-left text-sm text-gray-600 bg-gray-50 hover:bg-blue-50 hover:text-blue-800 px-4 py-3 rounded-xl border border-gray-200 hover:border-blue-300 transition-all"
                >
                  "{problem}"
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-8 text-center">
            <div className="text-3xl mb-2">❌</div>
            <p className="text-red-700 font-medium">{error}</p>
          </div>
        )}

        {result && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-blue-900 to-green-700 text-white rounded-3xl p-8">
              <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">🤖</div>
                  <div>
                    <h3 className="font-bold text-lg">SarthakAI Analysis</h3>
                    <p className="text-blue-200 text-sm">
                      Based on your problem description
                    </p>
                  </div>
                </div>
                <button
                  onClick={shareOnWhatsApp}
                  className="bg-green-500 hover:bg-green-400 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors shadow"
                >
                  📲 Share on WhatsApp
                </button>
              </div>
              <p className="text-blue-100 leading-relaxed">{result.message}</p>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
              <h3 className="font-bold text-blue-900 mb-4">
                📊 Your needs map to these SDGs (click to explore schemes):
              </h3>
              <div className="flex flex-wrap gap-3">
                {result.sdgs?.map((sdg, i) => {
                  const s = sdgMap[sdg];
                  if (!s) return null;
                  return (
                    <Link
                      key={i}
                      to={s.path}
                      className={
                        "flex items-center gap-2 px-4 py-2 rounded-full border-2 transition-colors " +
                        s.color
                      }
                    >
                      <span>{s.emoji}</span>
                      <span className="font-semibold text-blue-900 text-sm">
                        {s.sdg}
                      </span>
                      <span className="text-gray-600 text-sm">— {s.title}</span>
                      <span className="text-xs text-blue-700 font-bold">→</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
              <h3 className="font-bold text-blue-900 mb-6">
                🎯 Recommended Resources:
              </h3>
              <div className="space-y-4">
                {result.resources?.map((resource, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100"
                  >
                    <div className="bg-blue-900 text-white text-xs font-bold px-3 py-1 rounded-full mt-0.5 whitespace-nowrap">
                      {resource.type}
                    </div>
                    <div>
                      <h4 className="font-semibold text-blue-900">
                        {resource.name}
                      </h4>
                      <p className="text-gray-600 text-sm mt-0.5">
                        {resource.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                setResult(null);
                setInput("");
              }}
              className="w-full border-2 border-blue-900 text-blue-900 py-4 rounded-xl font-semibold hover:bg-blue-50 transition-colors"
            >
              🔄 Analyze Another Problem
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export default AIAssistant;

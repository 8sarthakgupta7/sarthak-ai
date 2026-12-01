import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

const WAYS = [
  {
    id: "Volunteer Time",
    emoji: "🤝",
    title: "Volunteer Time",
    desc: "Join local drives, teach students, or help families apply for schemes.",
  },
  {
    id: "Donate Resources",
    emoji: "📦",
    title: "Donate Resources",
    desc: "Share surplus food, books, clothes, or essential supplies via NGOs.",
  },
  {
    id: "Pro-Bono Skills",
    emoji: "👨‍⚕️",
    title: "Pro-Bono Skills",
    desc: "Offer free medical advice, career mentoring, tech help, or legal guidance.",
  },
  {
    id: "NGO / Org Partner",
    emoji: "🏛️",
    title: "NGO / Org Partner",
    desc: "Collaborate as an organisation to verify missions and expand reach.",
  },
];

const SDG_OPTIONS = [
  "SDG 1 — No Poverty",
  "SDG 2 — Zero Hunger",
  "SDG 3 — Good Health",
  "SDG 4 — Quality Education",
  "SDG 5 — Gender Equality",
  "SDG 8 — Decent Work",
  "SDG 11 — Sustainable Cities",
];

function Contribute() {
  const { user } = useAuth();
  const [selectedWay, setSelectedWay] = useState(WAYS[0].id);
  const [formData, setFormData] = useState({
    name: "",
    contact: user?.email || "",
    city: "",
    sdg_focus: SDG_OPTIONS[0],
    details: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [recentPledges, setRecentPledges] = useState([]);

  const loadPledges = async () => {
    const { data } = await supabase
      .from("contributions")
      .select("id, name, city, contribution_type, sdg_focus, created_at")
      .order("created_at", { ascending: false })
      .limit(6);

    if (data) setRecentPledges(data);
  };

  useEffect(() => {
    loadPledges();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const { error: dbError } = await supabase.from("contributions").insert({
      user_id: user?.id || null,
      name: formData.name.trim(),
      contact: formData.contact.trim(),
      city: formData.city.trim(),
      contribution_type: selectedWay,
      sdg_focus: formData.sdg_focus,
      details: formData.details.trim(),
    });

    if (dbError) {
      setError("Could not save pledge: " + dbError.message);
      setSubmitting(false);
      return;
    }

    setSubmitted(true);
    setSubmitting(false);
    setFormData({ ...formData, details: "" });
    loadPledges();
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-green-700 via-emerald-700 to-blue-900 text-white py-16 px-4 text-center">
        <div className="text-5xl mb-4">🤝</div>
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          Start Contributing
        </h1>
        <p className="text-green-100 text-lg max-w-2xl mx-auto">
          Your time, skills, or resources can directly uplift a family or
          community. Choose how you want to help and register your pledge below.
        </p>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
        {/* Step 1: Pick Contribution Type */}
        <section>
          <h2 className="text-2xl font-bold text-blue-900 mb-2">
            1. Choose How You Want to Help
          </h2>
          <p className="text-gray-500 text-sm mb-6">
            Select a track below to pre-fill your contribution pledge.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WAYS.map((w) => (
              <button
                type="button"
                key={w.id}
                onClick={() => {
                  setSelectedWay(w.id);
                  setSubmitted(false);
                }}
                className={`text-left p-5 rounded-2xl border-2 transition-all ${
                  selectedWay === w.id
                    ? "border-green-600 bg-green-50 shadow-md"
                    : "border-gray-200 bg-white hover:border-green-300"
                }`}
              >
                <div className="text-3xl mb-3">{w.emoji}</div>
                <h3 className="font-bold text-blue-900 mb-1">{w.title}</h3>
                <p className="text-gray-600 text-xs leading-relaxed">
                  {w.desc}
                </p>
              </button>
            ))}
          </div>
        </section>

        {/* Step 2: Pledge Form + Missions CTA */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {submitted ? (
              <div className="bg-white rounded-3xl shadow-sm border border-green-200 p-10 text-center">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="text-2xl font-bold text-blue-900 mb-2">
                  Thank You for Stepping Up!
                </h2>
                <p className="text-gray-600 text-sm max-w-md mx-auto mb-8">
                  Your <strong>{selectedWay}</strong> pledge for{" "}
                  <strong>{formData.sdg_focus}</strong> is now live in our
                  community database. Want to start taking action right now and
                  earn Impact XP?
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link
                    to="/missions"
                    className="bg-green-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors"
                  >
                    Explore SDG Missions & Earn XP →
                  </Link>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="border-2 border-blue-900 text-blue-900 px-6 py-3 rounded-xl text-sm font-semibold hover:bg-blue-50 transition-colors"
                  >
                    Make Another Pledge
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
                <h2 className="text-2xl font-bold text-blue-900 mb-1">
                  2. Register Your Pledge ({selectedWay})
                </h2>
                <p className="text-gray-500 text-sm mb-6">
                  Tell us your availability or what you'd like to contribute.
                </p>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl mb-5">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        placeholder="Your name or organisation"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-green-500 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                        Email or Phone *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.contact}
                        onChange={(e) =>
                          setFormData({ ...formData, contact: e.target.value })
                        }
                        placeholder="How we can reach you"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-green-500 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                        City / Location *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.city}
                        onChange={(e) =>
                          setFormData({ ...formData, city: e.target.value })
                        }
                        placeholder="e.g. Delhi, Shimla, Remote"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-green-500 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                        Preferred SDG Focus
                      </label>
                      <select
                        value={formData.sdg_focus}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            sdg_focus: e.target.value,
                          })
                        }
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-green-500 text-sm bg-white"
                      >
                        {SDG_OPTIONS.map((sdg) => (
                          <option key={sdg} value={sdg}>
                            {sdg}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      How would you like to help? *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={formData.details}
                      onChange={(e) =>
                        setFormData({ ...formData, details: e.target.value })
                      }
                      placeholder="e.g. I can teach basic computer skills on weekends, or donate 20 school notebooks..."
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-green-500 text-sm resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-gradient-to-r from-green-600 to-blue-900 text-white py-3.5 rounded-xl font-semibold hover:opacity-90 transition-all shadow-md disabled:opacity-50"
                  >
                    {submitting
                      ? "Saving Pledge..."
                      : "Register Contribution Pledge 🚀"}
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <div className="space-y-5">
            <div className="bg-gradient-to-br from-blue-900 to-green-700 text-white rounded-3xl p-6">
              <div className="text-3xl mb-3">🏆</div>
              <h3 className="font-bold text-lg mb-2">Want Gamified Impact?</h3>
              <p className="text-blue-100 text-sm mb-5 leading-relaxed">
                Complete verified real-world SDG Missions, unlock badges, and
                track your Impact XP across all 7 goals.
              </p>
              <Link
                to="/missions"
                className="block text-center bg-green-500 hover:bg-green-400 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors"
              >
                Go to SDG Missions →
              </Link>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
              <div className="text-3xl mb-3">📍</div>
              <h3 className="font-bold text-blue-900 text-lg mb-2">
                Partner With Local NGOs
              </h3>
              <p className="text-gray-600 text-sm mb-5 leading-relaxed">
                Want to donate directly to an established organisation? Find
                verified NGOs by SDG.
              </p>
              <Link
                to="/ngos"
                className="block text-center border-2 border-blue-900 text-blue-900 hover:bg-blue-50 py-2.5 rounded-xl text-sm font-semibold transition-colors"
              >
                View NGO Directory →
              </Link>
            </div>
          </div>
        </section>

        {/* Live Community Pledges Feed */}
        {recentPledges.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-blue-900 mb-1">
              🌟 Recent Community Pledges
            </h2>
            <p className="text-gray-500 text-sm mb-5">
              Live contributions registered by citizens and volunteers on
              SarthakAI.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentPledges.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-1 rounded-full">
                      {p.contribution_type}
                    </span>
                    <span className="text-xs text-gray-400">📍 {p.city}</span>
                  </div>
                  <h3 className="font-bold text-blue-900 text-sm">{p.name}</h3>
                  <p className="text-xs text-gray-500 mt-1">{p.sdg_focus}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default Contribute;

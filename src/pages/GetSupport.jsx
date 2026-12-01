import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

const HELPLINES = [
  { number: "112", label: "National Emergency", emoji: "🚨" },
  { number: "108", label: "Ambulance", emoji: "🚑" },
  { number: "181", label: "Women Helpline", emoji: "🩷" },
  { number: "1098", label: "Childline", emoji: "🧒" },
  { number: "14416", label: "Mental Health", emoji: "🧠" },
  { number: "1930", label: "Cyber Crime", emoji: "🛡️" },
];

const CATEGORIES = [
  { label: "Financial & Welfare Aid (SDG 1)", path: "/sdg1" },
  { label: "Food & Farmer Support (SDG 2)", path: "/sdg2" },
  { label: "Healthcare & Medical (SDG 3)", path: "/sdg3" },
  { label: "Education & Scholarship (SDG 4)", path: "/sdg4" },
  { label: "Women Safety & Legal Aid (SDG 5)", path: "/sdg5" },
  { label: "Jobs & Skill Training (SDG 8)", path: "/sdg8" },
  { label: "Civic & Community Issue (SDG 11)", path: "/sdg11" },
];

function GetSupport() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    contact: user?.email || "",
    city: "",
    category: CATEGORIES[0].label,
    urgency: "Normal",
    description: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedData, setSubmittedData] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const { error: dbError } = await supabase.from("support_requests").insert({
      user_id: user?.id || null,
      name: formData.name.trim(),
      contact: formData.contact.trim(),
      city: formData.city.trim(),
      category: formData.category,
      urgency: formData.urgency,
      description: formData.description.trim(),
    });

    if (dbError) {
      setError("Could not submit request: " + dbError.message);
      setSubmitting(false);
      return;
    }

    const matchedCat =
      CATEGORIES.find((c) => c.label === formData.category) || CATEGORIES[0];
    setSubmittedData({
      category: formData.category,
      path: matchedCat.path,
      refId: "SR-" + Math.floor(100000 + Math.random() * 900000),
    });
    setSubmitting(false);
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-green-700 text-white py-16 px-4 text-center">
        <div className="text-5xl mb-4">🙏</div>
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          Get Support & Guidance
        </h1>
        <p className="text-blue-100 text-lg max-w-2xl mx-auto">
          Submit your requirement to connect with verified NGOs, welfare
          schemes, or community volunteers—or reach immediate helplines below.
        </p>
      </section>

      {/* Emergency Helplines */}
      <section className="bg-white border-b border-gray-100 py-8 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-sm font-bold text-red-700 uppercase tracking-wider mb-4">
            📞 24/7 India Emergency Helplines (Tap to Call)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {HELPLINES.map((h) => (
              <a
                key={h.number}
                href={"tel:" + h.number}
                className="bg-red-50 hover:bg-red-100 border border-red-200 rounded-2xl p-3 text-center transition-colors"
              >
                <div className="text-xl mb-1">{h.emoji}</div>
                <div className="text-lg font-extrabold text-red-700">
                  {h.number}
                </div>
                <div className="text-xs text-gray-600">{h.label}</div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 px-4 max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Support Request Form */}
        <div className="lg:col-span-2">
          {submittedData ? (
            <div className="bg-white rounded-3xl shadow-sm border border-green-200 p-10 text-center">
              <div className="text-6xl mb-4">✅</div>
              <h2 className="text-2xl font-bold text-blue-900 mb-2">
                Support Request Logged
              </h2>
              <p className="text-sm text-gray-500 mb-4">
                Reference ID:{" "}
                <span className="font-mono font-bold text-blue-900">
                  {submittedData.refId}
                </span>
              </p>
              <p className="text-gray-600 text-sm max-w-md mx-auto mb-8">
                Your request under <strong>{submittedData.category}</strong> has
                been saved. While our partner network reviews it, you can also
                explore schemes directly or ask SarthakAI.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  to={submittedData.path}
                  className="bg-blue-900 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-blue-800 transition-colors"
                >
                  Explore Related Schemes →
                </Link>
                <Link
                  to="/ai-assist"
                  className="bg-green-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors"
                >
                  🤖 Get Instant AI Plan
                </Link>
              </div>
              <button
                onClick={() => {
                  setSubmittedData(null);
                  setFormData({
                    ...formData,
                    description: "",
                  });
                }}
                className="mt-6 text-xs text-gray-500 underline hover:text-blue-900"
              >
                Submit another request
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
              <h2 className="text-2xl font-bold text-blue-900 mb-1">
                Request Assistance
              </h2>
              <p className="text-gray-500 text-sm mb-6">
                Fill in a few details so we can route your request to the right
                support network.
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
                      placeholder="Your name"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Phone or Email *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.contact}
                      onChange={(e) =>
                        setFormData({ ...formData, contact: e.target.value })
                      }
                      placeholder="10-digit phone or email"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      City / District *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.city}
                      onChange={(e) =>
                        setFormData({ ...formData, city: e.target.value })
                      }
                      placeholder="e.g. Shimla, Himachal Pradesh"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Urgency Level
                    </label>
                    <select
                      value={formData.urgency}
                      onChange={(e) =>
                        setFormData({ ...formData, urgency: e.target.value })
                      }
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-sm bg-white"
                    >
                      <option value="Normal">Normal (Within a few days)</option>
                      <option value="High">High (Within 24 hours)</option>
                      <option value="Urgent">Urgent (Immediate help)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Type of Support Needed *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-sm bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.label} value={c.label}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Describe Your Situation *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Briefly explain what kind of help you or your family need..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-sm resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-blue-900 to-green-700 text-white py-3.5 rounded-xl font-semibold hover:opacity-90 transition-all shadow-md disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Submit Support Request →"}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Right Sidebar: Faster Options */}
        <div className="space-y-5">
          <div className="bg-gradient-to-br from-blue-900 to-green-700 text-white rounded-3xl p-6">
            <div className="text-3xl mb-3">🤖</div>
            <h3 className="font-bold text-lg mb-2">Want Instant Answers?</h3>
            <p className="text-blue-100 text-sm mb-5 leading-relaxed">
              Use our Voice + Hindi/English AI Assistant to get matched with
              government schemes in seconds.
            </p>
            <Link
              to="/ai-assist"
              className="block text-center bg-green-500 hover:bg-green-400 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors"
            >
              Open AI Assistant →
            </Link>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
            <div className="text-3xl mb-3">🏛️</div>
            <h3 className="font-bold text-blue-900 text-lg mb-2">
              Contact Verified NGOs
            </h3>
            <p className="text-gray-600 text-sm mb-5 leading-relaxed">
              Browse 14+ verified organisations working across poverty, hunger,
              health, and education in India.
            </p>
            <Link
              to="/ngos"
              className="block text-center border-2 border-blue-900 text-blue-900 hover:bg-blue-50 py-2.5 rounded-xl text-sm font-semibold transition-colors"
            >
              Browse NGO Directory →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default GetSupport;

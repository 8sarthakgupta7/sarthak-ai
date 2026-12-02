# 🌍 SarthakAI — AI-Powered UN SDG Resource & Community Platform

**Live Demo:** [https://sarthakai-sdg.vercel.app/](https://sarthakai-sdg.vercel.app/)

SarthakAI is a two-sided full-stack web platform designed for India that connects citizens facing socio-economic challenges with relevant government welfare schemes, verified NGOs, emergency helplines, and community contributors—mapped across **7 UN Sustainable Development Goals (SDGs)**.

---

## ✨ Key Features

- **🤖 Multilingual & Voice-Enabled AI Assistant (`/ai-assist`):** Users can type or speak (via the Web Speech API) in English, Hinglish, or Hindi. Powered by the Groq API, it returns structured JSON recommendations mapping the user's issue to clickable SDG modules, relevant schemes, NGO support, immediate next steps, and one-click **WhatsApp sharing**.
- **🙏 Dedicated "Get Support" Workflow (`/get-support`):** Features tap-to-call 24/7 Indian emergency helplines (`112`, `108`, `181`, `1098`, `14416`, `1930`) alongside a structured support request form persisted in Supabase.
- **🤝 Dedicated "Start Contributing" Workflow (`/contribute`):** Lets citizens, volunteers, and organisations register pledges (Volunteer Time, Donate Resources, Pro-Bono Skills, NGO Partnerships) with a live **Recent Community Pledges** feed.
- **🏆 Gamified SDG Missions (`/missions`):** Authenticated users can accept and complete real-world SDG actions, earn Impact XP, level up, and track their per-goal contribution profile with real-time database persistence.
- **📊 7 Dedicated SDG Modules:** Curated schemes, resources, and action pathways for **SDG 1** (No Poverty), **SDG 2** (Zero Hunger), **SDG 3** (Good Health), **SDG 4** (Quality Education), **SDG 5** (Gender Equality), **SDG 8** (Decent Work), and **SDG 11** (Sustainable Cities).
- **🏛️ Verified NGO Directory (`/ngos`):** Searchable directory of Indian NGOs categorised by SDG focus.

---

## 🛠️ Tech Stack

| Layer              | Technology                                            |
| :----------------- | :---------------------------------------------------- |
| **Frontend**       | React (Vite), React Router DOM, Tailwind CSS          |
| **AI & Voice**     | Groq API (structured JSON inference), Web Speech API  |
| **Backend & Auth** | Supabase (PostgreSQL, Email Auth, Row Level Security) |
| **Deployment**     | Vercel (with SPA rewrite rules via `vercel.json`)     |

---

## 🗄️ Database Schema (Supabase PostgreSQL)

- **`profiles`** — Stores user profile metadata, role, Impact XP, and level.
- **`mission_completions`** — Tracks completed SDG missions per user to prevent duplicate XP awards and persist progress.
- **`support_requests`** — Stores citizen assistance requests submitted via `/get-support` with urgency and SDG category.
- **`contributions`** — Stores volunteer/donor pledges submitted via `/contribute` and powers the live community feed.

<!-- Uncomment after adding your Supabase Schema Visualizer screenshot to docs/er-diagram.png -->

---

## 🚀 Local Setup

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/8sarthakgupta7/sarthak-ai.git](https://github.com/8sarthakgupta7/sarthak-ai.git)
   cd sarthak-ai
   ```

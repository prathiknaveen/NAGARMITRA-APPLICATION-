# NagarMitra (नगरमित्र) - Smart Civic AI Companion

NagarMitra is a modern, full-stack, hackathon-grade civic intelligence platform built on React, Express, and Google Gemini AI. It empowers Indian citizens—starting with the notoriously congested **Silk Board Ward, Bengaluru**—to report physical city infrastructure issues, participate in local peer-auditing, track municipal SLAs, unlock ecological reward passes, and consult an intelligent localized legal advisor.

---

## 🚀 Key Features Matrix (10-in-1 Suite)

NagarMitra implements a cohesive, high-fidelity experience spanning ten distinct tabs and panels:

1. **Home Dashboard**: View real-time BBMP progress, daily active citizen streaks, a rotating list of AI-generated motivational quotes, and a summary of ecological savings.
2. **AI-Enabled Report Intake**: File potholes, garbage dumps, or water leak issues. Citizens can upload street images and record voice testimonials. Gemini AI automatically categorizes the grievance, estimates resolution urgency, translates regional languages, and validates reporting authenticity.
3. **Acoustic Voice Reporter**: Dictate civic hurdles in Kannada, Hindi, or English. Audio inputs undergo acoustic trans-coding and semantic parsing via Gemini to produce clean textual tickets.
4. **Interactive Tracking & SLA Engine**: Monitor ticket lifecycles (Submitted, Under Review, Dispatched, Resolved) with strict municipal SLA countdowns.
5. **Decentralized Peer-Verification**: Prevent spam reporting through crowd validation. Residents visit and upvote nearby reported issues to earn validation points.
6. **Live Civic Map Canvas**: A dynamic, fully custom vector visual map of Bengaluru tracking hot zones, resolved repairs, and active ward hurdles.
7. **Community Pulse & Referendums**: Vote on municipal policy polls (e.g., Silk Board elevated road plans, dry waste collection adjustments) and explore ward-wide statistic sheets.
8. **Gamified Rewards & Quests Hub**:
   - **XP Progression**: Earn XP through reports, validations, and daily activity to level up.
   - **Merit Badges**: Unlock cryptographic citizen badges (*First Report, Community Guardian, Top Validator, Super Citizen, Community Hero*).
   - **Streak Maintenance**: Claim a daily check-in bonus to preserve active reporting multipliers.
   - **Gemini AI Quests**: Automatically generates personalized, ward-specific quests (e.g., "Confirm 3 issues near Outer Ring Road", "Validate water leak near Silk Board Flyover").
   - **Rewards Store**: Redeem hard-earned points for digital Bengaluru Metro passes, bus ticket coupons, or real-world eco-actions (e.g., BBMP tree planting).
9. **Gemini Predictive Safeguard Forecasts**: Leverages historical reporting data to forecast monsoon sewage bottlenecks, road erosion risks, and waste accumulations before they occur.
10. **NagarMitra AI Companion**: A persistent, context-aware conversational chat assistant. Accessible both as a **floating bottom-right bubble** and a full-screen panel, communicating with a Gemini-powered endpoint that is supplied with the resident's active profile and ward stats.
11. **Administrative Sandbox Panel**: A fully featured official control board displaying municipal analytics, allowing ward hygiene score adjustment, monitoring live municipal impact indicators, triggering simulated heavy monsoons, and displaying the Firestore blueprint schema.

---

## 🛠️ Tech Stack & Architecture

- **Front-End**: React 19, TypeScript, Tailwind CSS, Lucide Icons, Framer Motion
- **Back-End**: Node.js, Express, `esbuild` bundling, `tsx` hot execution
- **AI Integrations**: `@google/genai` TypeScript SDK utilizing `gemini-2.5-flash` for:
  - Contextual Conversational Chat
  - Multilingual Speech Translation & Semantic Transcription
  - Personalized Civic Quest Generation
  - AI Impact Metrics Estimation (calculating accidents prevented, liters of water saved, and pedestrian night safety hours)
- **Database Schema**: Structured Firestore configuration defined inside `firebase-blueprint.json` and secured by `firestore.rules`.

---

## 📦 Local Installation & Setup

Ensure you have [Node.js (v18 or higher)](https://nodejs.org/) installed.

1. **Clone the repository and install dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Create a `.env` file in the root directory (referencing `.env.example`):
   ```env
   GEMINI_API_KEY="your-gemini-api-key-here"
   APP_URL="http://localhost:3000"
   ```
   *Note: In the Google AI Studio container, `GEMINI_API_KEY` is automatically managed and injected via the Secrets/Settings tab.*

3. **Start the Development Server**:
   ```bash
   npm run dev
   ```
   The backend server and Vite bundler will start in parallel using `tsx` on **port 3000**:
   ```
   http://localhost:3000
   ```

---

## 🏗️ Production Deployment

To package and deploy NagarMitra into standard container services like **Google Cloud Run**:

1. **Compile & Bundle**:
   ```bash
   npm run build
   ```
   This generates a fast, static client build in `dist/` and compiles the backend TypeScript `server.ts` into a single, highly performant, self-contained CommonJS file (`dist/server.cjs`) using `esbuild`.

2. **Run in Production**:
   ```bash
   npm start
   ```

---

## 💎 Design System & Visual Polish

NagarMitra adopts a bespoke **Modern Indian Slate** visual theme:
- **Typography**: Clean, tech-forward headings paired with high-readability monospaced indicators.
- **Accents**: Deep Indigo (`#1E3A8A`), vibrant Saffron (`#FF9933`), and Swachh Green (`#10B981`) echoing national civic pride.
- **Micro-interactions**: Fluid Framer Motion state transitions, scale feedback on hover, and smooth slide-in notification panels.

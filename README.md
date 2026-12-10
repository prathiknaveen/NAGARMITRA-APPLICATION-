<div align="center">

# 🏙️ NagarMitra · नगरमित्र

### *A friend for your city. A voice for your ward.*

**NagarMitra turns a photo, a voice note or a one-line complaint into a verified, tracked and accountable civic ticket, with Google Gemini doing the heavy lifting.**

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini_2.5_Flash-1E3A8A?style=for-the-badge&logo=googlegemini&logoColor=white)
![Firebase](https://img.shields.io/badge/Firestore-FF9933?style=for-the-badge&logo=firebase&logoColor=white)

[The Problem](#-the-problem) · [Features](#-features) · [How It Works](#%EF%B8%8F-how-it-works) · [Tech Stack](#%EF%B8%8F-tech-stack) · [Getting Started](#-getting-started) · [Roadmap](#%EF%B8%8F-roadmap)

</div>

---

## 🚧 The Problem

Every Bengaluru resident knows *that* pothole, the one that has been "under review" since last monsoon.

Civic complaints get scattered across WhatsApp groups, helpline queues and paper forms. Citizens don't know who is responsible or when a fix is due, and authorities can't tell a real emergency from a duplicate. Over time people stop reporting, and small problems become permanent ones.

## 💡 The Idea

**NagarMitra** (*Nagar* = city, *Mitra* = friend) is an AI civic companion that closes the loop between residents and the municipality:

> **Report → Verify → Track → Resolve → Reward**

The pilot is set in the **Silk Board ward, Bengaluru**, one of India's most congested junctions. The reasoning: if civic reporting can work there, it can work anywhere.

---

## ✨ Features

NagarMitra is a 10-in-1 civic suite. Each module solves one link in the chain.

| | Module | What it does |
|:-:|---|---|
| 📸 | **AI Report Intake** | Upload a street photo and describe the issue. Gemini classifies it (pothole, garbage, water leak and more), estimates urgency and checks that the report is genuine. |
| 🎙️ | **Voice Reporter** | Speak in **Kannada, Hindi or English**. Gemini transcribes, translates and turns the recording into a clean, structured ticket. |
| ⏱️ | **Tracking & SLA Engine** | Follow every ticket from *Submitted* → *Under Review* → *Dispatched* → *Resolved*, with a live countdown against the municipal SLA. |
| 🤝 | **Peer Verification** | Neighbours confirm nearby issues, which filters out spam and moves real problems up the queue. |
| 🗺️ | **Live Civic Map** | A custom vector map of Bengaluru showing hot zones, active complaints and completed repairs. |
| 🗳️ | **Community Pulse** | Vote on local polls, such as the Silk Board elevated road or dry-waste collection timings, and explore ward-level statistics. |
| 🏆 | **Rewards & Quests** | Earn XP, badges and daily streaks. Gemini generates ward-specific quests, and points can be redeemed for metro passes, bus coupons or tree planting. |
| 🌧️ | **Predictive Forecasts** | Uses past reports to flag likely monsoon drain blockages, road erosion and waste build-up *before* they happen. |
| 🤖 | **NagarMitra AI Companion** | A context-aware Gemini chat assistant that knows your profile and ward. Available as a floating bubble or a full-screen panel. |
| 🏛️ | **Admin Sandbox** | An officials' dashboard with ward analytics, hygiene-score controls, impact indicators, a monsoon simulation and the Firestore schema viewer. |

---

## ⚙️ How It Works

```mermaid
flowchart LR
    A["👤 Citizen<br/>photo · voice · text"] --> B["🖥️ Express API<br/>server.ts"]
    B --> C["✨ Gemini 2.5 Flash<br/>classify · translate · verify"]
    C --> D[("🔥 Firestore<br/>tickets · users · wards")]
    D --> E["⏱️ Tracking & SLA"]
    D --> F["🤝 Peer verification"]
    F --> G["🏆 XP · badges · rewards"]
    D --> H["🏛️ Admin panel & forecasts"]
```

**Where Gemini is used**

- 💬 **Conversational chat**: the AI Companion is grounded in the user's profile and ward data
- 🌐 **Multilingual speech**: transcription and translation of Kannada and Hindi reports
- 🎯 **Quest generation**: personalised civic tasks for each ward
- 📊 **Impact estimates**: accidents prevented, litres of water saved, hours of safer night walking

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19 · TypeScript · Tailwind CSS · Framer Motion · Lucide Icons |
| **Backend** | Node.js · Express · `tsx` (dev) · `esbuild` (production bundle) |
| **AI** | Google Gemini `gemini-2.5-flash` via the `@google/genai` SDK |
| **Data** | Cloud Firestore, with the schema in `firebase-blueprint.json` and security in `firestore.rules` |
| **Build** | Vite |

---

## 📁 Project Structure

```
NAGARMITRA-APPLICATION-/
├── src/
│   ├── App.tsx               # All screens and panels of the app
│   ├── main.tsx              # React entry point
│   ├── index.css             # Tailwind + theme styles
│   ├── firebase.ts           # Firebase initialisation
│   ├── firebase-schema.ts    # Typed Firestore models
│   └── mockData.ts           # Sample ward data for demos
├── server.ts                 # Express server + Gemini API routes
├── firebase-blueprint.json   # Firestore collection blueprint
├── firestore.rules           # Firestore security rules
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js 18+**
- A **Gemini API key**, free from [Google AI Studio](https://aistudio.google.com/apikey)

### 1. Clone and install

```bash
git clone https://github.com/prathiknaveen/NAGARMITRA-APPLICATION-.git
cd NAGARMITRA-APPLICATION-
npm install
```

### 2. Configure the environment

Create a `.env` file in the project root:

```env
GEMINI_API_KEY="your-gemini-api-key-here"
APP_URL="http://localhost:3000"
```

> [!NOTE]
> Inside Google AI Studio, `GEMINI_API_KEY` is injected automatically from the Secrets tab.

### 3. Run it

```bash
npm run dev
```

Open **http://localhost:3000**. The Express server and Vite run together on a single port.

> [!TIP]
> The app ships with sample ward data (`src/mockData.ts`), so you can explore every screen right away.

### 🌐 Production build

```bash
npm run build   # static client in dist/ + server bundled to dist/server.cjs
npm start       # serve the production build
```

The output is a single self-contained server file, ready for container platforms such as **Google Cloud Run**.

---

## 🎨 Design Language: *Modern Indian Slate*

| Colour | Hex | Meaning |
|---|---|---|
| 🟦 Deep Indigo | `#1E3A8A` | Trust and governance |
| 🟧 Saffron | `#FF9933` | Energy and civic pride |
| 🟩 Swachh Green | `#10B981` | Cleanliness and resolution |

Clean, tech-forward headings, monospaced data indicators and smooth Framer Motion transitions keep the interface calm, even when the city isn't.

---

## 🗺️ Roadmap

- [ ] Integration with real BBMP grievance channels
- [ ] Expansion beyond Silk Board to more Bengaluru wards
- [ ] Offline-first PWA for low-connectivity areas
- [ ] Duplicate detection using image and location similarity

---

## 👨‍💻 Author

**Prathik N**, B.Tech Electronics & Communication Engineering, VIT-AP University

[![GitHub](https://img.shields.io/badge/GitHub-prathiknaveen-181717?style=flat-square&logo=github)](https://github.com/prathiknaveen)

<div align="center">

---

*Built for the citizens who still report the pothole and still believe it will get fixed.* 🇮🇳

⭐ **If NagarMitra resonates with you, consider starring the repo.**

</div>

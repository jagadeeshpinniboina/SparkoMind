<div align="center">

# 🧠 SparkoMind

**Spark Your Mind. Shape Your Future.**

*An age-adaptive, multi-zone cognitive training platform tailored for Kids, Adults, and Seniors.*

[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

</div>

---

## ✨ What Is SparkoMind?

SparkoMind is a full-stack cognitive development web application built around **three age-tailored training environments**. Rather than forcing every player into a single generic interface, SparkoMind adapts its **visual pacing, layout density, contrast, feedback voice, and progression mechanics** to match the needs of each age group—delivering **12 handcrafted interactive games** across **60 progressive levels** (Levels 1–5 per game).

---

## 🌍 Three Isolated Demographic Zones

| Zone | Target Audience | Experience & Design Philosophy |
| :--- | :--- | :--- |
| **🚀 Kids Universe** | Ages **6–12** | Playful STEM & logic labs, celestial Day/Night visuals, Wonder Stars (`1★–3★`), and built-in daily screen-time protection with a **60-minute cooldown**. |
| **⚡ Adults Neuro-Lab** | Ages **13–59** | Focused analytical workspace featuring latency, streak, and accuracy telemetry alongside spatial rotation and executive-control drills. |
| **🌿 Senior Sanctuary** | Ages **60+** | Unhurried, comfortable pacing with high-clarity typography, serene Light/Dark contrast, gentle audio feedback, and stress-free mental exercises. |

---

## 🎮 Complete Game Catalog (12 Games · 60 Progressive Levels)

Every game spans **5 progressive levels**, totaling **60 playable levels** across the platform:

| Zone | Game | Slug | Core Cognitive Focus | Levels |
| :--- | :--- | :--- | :--- | :---: |
| **Kids Universe** | **BotScript** | `bot-script` | Block coding, loops & conditional logic | 1 – 5 |
| **Kids Universe** | **Circuit Connect** | `circuit-connect` | Conduit rotation & spatial pathing | 1 – 5 |
| **Kids Universe** | **Gravity Sling** | `gravity-sling` | Orbital trajectory & physics intuition | 1 – 5 |
| **Kids Universe** | **Color Lab** | `color-lab` | Color ratio blending & deductive logic | 1 – 5 |
| **Adults Neuro-Lab** | **NeuroMatrix** | `neuro-matrix` | Working memory & matrix transformations | 1 – 5 |
| **Adults Neuro-Lab** | **ChronoReflex** | `chrono-reflex` | Stroop conflict & rapid rule switching | 1 – 5 |
| **Adults Neuro-Lab** | **Neon Sudoku** | `neon-sudoku` | Progressive `4×4` & `6×6` number deduction | 1 – 5 |
| **Adults Neuro-Lab** | **Crown Grid** | `crown-grid` | Territory constraint spatial placement | 1 – 5 |
| **Senior Sanctuary** | **HeritageMatch** | `heritage-match` | Cultural & nature visual memory pairing | 1 – 5 |
| **Senior Sanctuary** | **Golden Zip** | `golden-zip` | Sequential full-board path connection | 1 – 5 |
| **Senior Sanctuary** | **Quilt Patches** | `quilt-patches` | Stitched grid partitioning & area logic | 1 – 5 |
| **Senior Sanctuary** | **Timber Unbolt** | `timber-unbolt` | Relaxed joinery unbolting spatial puzzle | 1 – 5 |

---

## ⚙️ Key Engineering Highlights

- **Strict Per-Zone & Per-Account State Isolation:** Progress, stars, XP, active streaks, level unlocks, and daily missions are partitioned cleanly per user account and per demographic zone (`kids`, `adults`, `seniors`) so switching zones never leaks scores or unlocks across environments.
- **Email OTP Verification & Session Security:** 6-digit email OTP verification powered by Nodemailer SMTP with masked email privacy hints, `bcryptjs` password hashing, and JWT sessions delivered via `httpOnly` cookies.
- **Day / Night Reactive Theming:** Instant Light and Dark theme toggling (`data-theme`) synchronized with zone-specific celestial hero scenes and accessible high-contrast UI tokens across dashboards, stats, and victory modals.
- **Dual-Port Server Resilience (`8000` / `5000`):** Express binds primary (`8000`) and secondary (`5000`) listeners with graceful `EADDRINUSE` handling and an automatic pre-startup port cleaner (`backend/scripts/cleanPort.js`) so `npm run dev` starts reliably on Windows, macOS, and Linux.
- **Kids Screen-Time Safeguards & 60-Minute Cooldown:** Real-time active play tracking, a 30-minute friendly reminder banner, a **60-minute live digital cooldown timer (`60:00`)** upon reaching daily limits, and PIN-gated Parent Controls (`+15m`/`+30m` boosts, daily resets, and custom limits).

---

## 📁 Project Structure

```text
SparkoMind/
├── backend/
│   ├── scripts/
│   │   └── cleanPort.js              # Clears stale dev ports before startup
│   ├── src/
│   │   ├── config/db.js              # MongoDB Mongoose connection setup
│   │   ├── controllers/              # Auth, games, challenges & contact controllers
│   │   ├── middleware/               # JWT auth guard & centralized error handling
│   │   ├── models/                   # User, Game, Challenge, Attempt, UserProgress
│   │   ├── routes/                   # REST API v1 endpoints (/api/v1/*)
│   │   ├── seeders/
│   │   │   ├── gamesList.js          # 12 core games catalog
│   │   │   ├── generateChallenges.js # 60 progressive level definitions
│   │   │   └── seedGames.js          # Database seeder script
│   │   ├── services/                 # Email/OTP service, move validator & XP engine
│   │   └── server.js                 # Dual-port Express app & lifecycle handlers
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── assets/                   # Zone visuals & avatar artwork
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── KidsScreenTime/   # Parent summary, timer tracker & cooldown lock
│   │   │   │   └── LevelVictoryModal/# Zone-tailored 1★–3★ level completion cards
│   │   │   ├── Navbar/               # Top navigation & theme controls
│   │   │   └── Sidebar/              # Zone-aware sidebar navigation
│   │   ├── context/                  # AuthContext & ThemeContext providers
│   │   ├── data/                     # Zone metadata & level descriptors
│   │   ├── engines/                  # Reusable cognitive game engines
│   │   ├── layouts/                  # MainLayout & DashboardLayout
│   │   ├── pages/
│   │   │   ├── auth/                 # Login, Register (OTP) & Forgot Password
│   │   │   ├── dashboard/
│   │   │   │   └── games/            # 12 standalone games across Kids/Adults/Seniors
│   │   │   ├── games/                # Zone-filtered Games Library & Game Detail
│   │   │   ├── leaderboard/          # Zone leaderboard
│   │   │   ├── missions/             # Zone daily/weekly missions
│   │   │   ├── profile/              # User profile & Kids screen-time preferences
│   │   │   ├── progress/             # Analytics, milestones & achievements
│   │   │   └── settings/             # Theme, preferences & account controls
│   │   └── utils/                    # Progression, screen-time, audio & API helpers
│   ├── vite.config.js                # Vite config & /api dev proxy
│   └── package.json
├── docs/architecture.md              # System architecture notes
├── .gitignore                        # Ignores node_modules, .env*, dist & caches
├── package.json                      # Root scripts & concurrent dev runner
└── README.md
```

---

## 🛠️ Local Setup & Running Guide

### Prerequisites

- **Node.js** `>= 18.x` (v20+ recommended)
- **npm** `>= 9.x`
- **MongoDB** `>= 6.x` (local instance or MongoDB Atlas connection string)

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/jagadeeshpinniboina/SparkoMind.git
cd SparkoMind

# Install root dev runner, backend dependencies, and frontend dependencies
npm install
npm install --prefix backend
npm install --prefix frontend
```

### 2. Configure Environment Variables

Create `backend/.env` and `frontend/.env` using the **Demo Templates** in the next section (`.env` files remain strictly untracked by Git).

### 3. Seed the Database (`seedGames.js`)

Populate MongoDB with all **12 core games** and **60 progressive challenges** (Levels 1–5 per game):

```bash
# Run from the repository root
npm run seed

# Or execute directly via Node
node backend/src/seeders/seedGames.js
```

### 4. Launch Development Servers

**Run Backend & Frontend together from root (recommended):**

```bash
npm run dev
```

- **Frontend (Vite):** `http://localhost:5173`
- **Backend API:** `http://localhost:8000` (with secondary listener on `http://localhost:5000`; health check at `/api/v1/health`)

**Or run in separate terminals:**

```bash
# Terminal 1 — Backend API
npm run dev --prefix backend

# Terminal 2 — Frontend SPA
npm run dev --prefix frontend
```

### 5. Verify Frontend Production Build

```bash
npm run build --prefix frontend
```

---

## 🔐 Environment Configuration (Demo Template)

Create the following two local files before starting the servers. Replace all placeholders with your own local/test values—**never commit real `.env` files or credentials**.

### `backend/.env`

```env
PORT=8000
NODE_ENV=development
MONGO_URI=your_mongodb_uri_here
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Optional SMTP Settings (for OTP Verification & Contact Emails)
SMTP_USER=your_email@example.com
SMTP_APP_PASSWORD=your_16_char_app_password_here
EMAIL_USER=your_email@example.com
EMAIL_APP_PASSWORD=your_16_char_app_password_here
```

### `frontend/.env`

```env
VITE_API_URL=http://localhost:8000
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
```

---

## 📜 License

MIT © SparkoMind

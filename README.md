# SparkoMind

> **Spark Your Mind. Shape Your Future.**  
> An Age-Adaptive, Generation-Aware Brain Training and Cognitive Development Platform built with **React**, **Vite**, **Node.js**, **Express**, and **MongoDB**.

---

## Overview

SparkoMind adapts its interface, pacing, contrast, feedback, and progression across **3 demographic zones**, featuring **12 core cognitive games** and **60 progressive levels** (Levels 1–5 per game):

### 1. Kids Universe (4 Games · 20 Levels)
Playful, encouraging STEM & problem-solving labs with built-in screen-time limits and cooldown controls:
- **BotScript** (`bot-script`) — Modular block coding, loops, and conditional logic
- **Circuit Connect** (`circuit-connect`) — Conduit rotation and spatial circuitry
- **Gravity Sling** (`gravity-sling`) — Orbital slingshot physics and trajectory intuition
- **Color Lab** (`color-lab`) — Light and potion color mixing deduction

### 2. Adults Neuro-Lab (4 Games · 20 Levels)
Focused cognitive training centered on working memory, reaction speed, and deductive logic:
- **NeuroMatrix** (`neuro-matrix`) — Spatial coordinate recall and matrix transformations
- **ChronoReflex** (`chrono-reflex`) — Color-ink conflict and rapid rule switching
- **Neon Sudoku** (`neon-sudoku`) — Progressive deductive number matrices
- **Crown Grid** (`crown-grid`) — Territory constraint spatial logic

### 3. Senior Sanctuary (4 Games · 20 Levels)
Warm, high-clarity, unhurried mental exercises with light/dark theme contrast support:
- **HeritageMatch** (`heritage-match`) — Calm cultural & nature visual memory pairing
- **Golden Zip** (`golden-zip`) — Numbered full-board path connection
- **Quilt Patches** (`quilt-patches`) — Stitched grid partitioning logic
- **Timber Unbolt** (`timber-unbolt`) — Relaxed joinery unbolting spatial puzzle

---

## Tech Stack

- **Frontend:** React 18, Vite 5, React Router, Axios, Lucide React, CSS Modules (Light & Dark themes)
- **Backend:** Node.js, Express, MongoDB & Mongoose, JWT authentication (`httpOnly` cookies), bcryptjs, Nodemailer
- **Tooling:** `concurrently`, `nodemon`

---

## Project Structure

```text
SparkoMind/
├── backend/
│   ├── scripts/cleanPort.js        # Frees ports before local dev startup
│   ├── src/
│   │   ├── config/                 # Database connection configuration
│   │   ├── controllers/            # Auth, game, challenge, and contact handlers
│   │   ├── middleware/             # Auth guard and error handlers
│   │   ├── models/                 # Mongoose schemas (User, Game, Challenge)
│   │   ├── routes/                 # Express API v1 routes
│   │   ├── seeders/
│   │   │   ├── gamesList.js        # 12 core zone games catalogue
│   │   │   ├── generateChallenges.js # 60 progressive level challenges
│   │   │   └── seedGames.js        # Database seeder script
│   │   ├── services/               # Validation, XP calculation, and email/OTP services
│   │   └── server.js               # Express entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/             # Shared UI, navigation, Victory & ScreenTime modals
│   │   ├── context/                # Auth & Theme contexts
│   │   ├── data/                   # Zone game metadata (kids, adults, seniors)
│   │   ├── layouts/                # Main & Dashboard layouts
│   │   ├── pages/                  # Landing, Auth, Dashboards, 12 Games, Progress pages
│   │   └── utils/                  # Progression, screen-time, stats, and API helpers
│   ├── .env.example
│   ├── vite.config.js
│   └── package.json
├── docs/                           # Architecture notes
├── .gitignore
├── package.json                    # Root scripts for running full stack concurrently
└── README.md
```

---

## Local Setup

### Prerequisites
- **Node.js** `>= 18.x` (v20+ recommended)
- **npm** `>= 9.x`
- **MongoDB** `>= 6.x` (local instance or MongoDB Atlas connection URI)

### 1. Install Dependencies

From the project root (`SparkoMind/`):

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

### 2. Configure Environment Variables

Create `.env` files from the provided templates (never commit `.env` files):

```bash
# Backend environment
cp backend/.env.example backend/.env

# Frontend environment
cp frontend/.env.example frontend/.env
```

Update `backend/.env` with your `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (`http://localhost:5173`), and optional SMTP credentials (`SMTP_USER`, `SMTP_APP_PASSWORD`) for OTP/contact email delivery.  
Update `frontend/.env` with `VITE_API_URL` (e.g., `http://localhost:8000` or `http://localhost:5000`) and optional `VITE_GOOGLE_CLIENT_ID`.

### 3. Seed the Database (`seedGames.js`)

Populate MongoDB with all **12 core games** and **60 progressive levels** (Levels 1–5 per game):

```bash
# From project root
npm run seed

# Or directly from backend
node backend/src/seeders/seedGames.js
```

Expected output confirms `12 games` and `60 challenges across levels 1–5` seeded cleanly.

### 4. Start the Application

#### Option A: Run Backend & Frontend Together (Recommended)
From the project root:

```bash
npm run dev
```

This clears stale dev ports (`cleanPort.js`) and runs both servers concurrently:
- **Frontend (Vite):** `http://localhost:5173`
- **Backend API:** `http://localhost:8000` (with secondary listener on `http://localhost:5000`; health check at `/api/v1/health`)

#### Option B: Run Individually

```bash
# Terminal 1 — Backend
npm run dev --prefix backend

# Terminal 2 — Frontend
npm run dev --prefix frontend
```

### 5. Production Frontend Build Check

```bash
npm run build --prefix frontend
```

---

## License

MIT © SparkoMind

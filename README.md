<div align="center">

# PulseFit — MERN Stack Fitness Tracker

**Track every workout, meal, body measurement, and milestone in one clean, secure full-stack web application.**

[Features](#-features) • [Team](#-project-team) • [Quick Start](#-quick-start) • [Documentation](#-documentation--demo-video) • [Architecture](#-architecture)

</div>

---

## 👥 Project Team (Aptech eProject — Batch `2404E`)

**Faculty Supervisor:** Abdul Jabbar

| Serial No. | Enrollment No. | Student Name | Primary Role |
| :---: | --- | --- | --- |
| 01 | `Student1584089` | **ALIA AZAM** | Backend REST API, MongoDB Models & JWT Auth |
| 02 | `Student1566621` | **EMAN SHAFEE AWAN** | React 18 Frontend, Light 3D UI & Mobile Responsiveness |
| 03 | `Student1572653` | **SANJANA** | Dashboard, Custom SVG Analytics Charts & CSV/PDF Reports |
| 04 | `Student1569917` | **ZAHABIA HAFEEZ** | QA Testing, User & Developer Documentation, Demo Video |

---

## 📚 Documentation & Demo Video

- **Complete Visual eProject Report (PDF):** [`docs/PulseFit_eProject_Documentation.pdf`](docs/PulseFit_eProject_Documentation.pdf)
- **Editable Word Documentation (DOCX):** [`docs/PulseFit_eProject_Documentation.docx`](docs/PulseFit_eProject_Documentation.docx)
- **Complete Narrated Walkthrough Video (MP4):** [`docs/PulseFit_Complete.mp4`](docs/PulseFit_Complete.mp4)
- **User Guide (Markdown):** [`docs/USER_GUIDE.md`](docs/USER_GUIDE.md)
- **Developer Documentation (Markdown):** [`docs/DEVELOPER_DOCS.md`](docs/DEVELOPER_DOCS.md)

---

## ⚡ Overview

**PulseFit** is a clean, beginner-friendly **MERN Stack** (MongoDB, Express.js, React, Node.js) Fitness Tracker built to satisfy every Functional and Non-Functional requirement of the Aptech eProject specification — without unnecessary libraries or bloated boilerplate.

### Design & UI Inspiration
- **[ReactBits](https://reactbits.dev)**: Lightweight React + CSS motion components (`BlurText`, `CountUp`, `SpotlightCard`, `AnimatedList`) with crisp light-mode elevation and violet accents.
- **[MotionSites](https://motionsites.ai/)**: Clean grid backdrop, pill-segmented filter bars, and spacious 3-column visual bento cards with custom-generated halal lifestyle & nutrition imagery.
- **[Unsloth](https://github.com/unslothai/unsloth)**: Crisp **Mint Light** studio aesthetic (`#f4faf7` / `#ffffff`), vibrant emerald accents (`#059669`), clean sidebar workspace shell, top daily calorie goal progress meter, and structured documentation layout. *(Note: Unsloth itself is an AI fine-tuning tool, so only its UI/theme & documentation clarity were used — no unrelated AI/Python dependencies were added.)*

---

## ⭐ Features

| Module | What You Can Do |
| --- | --- |
| **Authentication & Security** | Register with unique username & email, bcrypt password hashing, JWT login, protected routes, strict per-user ownership authorization, password updates, and GDPR consent/data export |
| **Workout Tracking** | Create, edit, and delete workout routines with exercises, sets, reps, weights, categories (`strength`, `cardio`, `hiit`, `flexibility`, `sports`), and tags |
| **Nutrition Tracking** | Log breakfast, lunch, dinner, and snacks with calories and macros (protein, carbs, fat) plus a live daily calorie budget meter |
| **Progress Tracking** | Full CRUD (create, edit, delete) for body weight, body fat %, chest/waist/arms measurements, 5K run times, and strength lifting PRs with interactive trend charts |
| **Dashboard & Analytics** | Personalized 3D KPI cards, recent workouts, today's macro donut chart, lifting progression, 7-day workout frequency, and calorie trends |
| **Search & Community** | Search workouts, nutrition entries, and public user profiles with follow/unfollow (respecting privacy settings) |
| **Alerts & Notifications** | Schedule custom workout, meal, and goal reminders (with live in-app due alert banners) + automated milestone and follower notifications |
| **Reports & Export** | Date-filtered fitness & nutrition reports with 1-click **CSV** downloads and print-ready **PDF** export |
| **Settings, Mobile & Support** | Mint Light / Pure Studio White themes, Metric (`kg`/`cm`) ↔ Imperial (`lbs`/`in`) live conversion, 100% mobile responsive (verified `0px` overflow across 375px/768px/1440px), FAQs & support tickets |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ (tested on v24)
- **MongoDB** (Local MongoDB Community Server OR MongoDB Atlas URI in `server/.env`).  
  *If no external MongoDB server is running locally, `server/config/db.js` automatically starts a real embedded local MongoDB instance storing data inside `server/data/mongo` so the app runs out of the box!*

### 1. Start the Backend API (`server/`)
```bash
cd server
npm install
npm start
```
The Express + MongoDB server runs on **`http://localhost:5000`**.

### 2. Start the React Frontend (`client/`)
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser!

### 3. Run Automated API & Authorization Tests
```bash
cd server
npm test
```

---

## 📁 Architecture

```text
fitness-tracker-mern/
├── server/                 # Node.js + Express + Mongoose REST API
│   ├── config/db.js        # MongoDB connection (+ automatic embedded fallback)
│   ├── middleware/         # JWT protect(), ensureOwner() authorization, request logger
│   ├── models/             # User, Workout, Nutrition, Progress, Reminder, Notification, SupportTicket
│   ├── routes/             # 9 clean Express route modules
│   ├── test/api.test.js    # Integration tests (Auth, Authorization isolation, CRUD)
│   └── server.js           # Express app entry point
├── client/                 # React + Vite SPA
│   └── src/
│       ├── components/ui/  # BlurText, CountUp, SpotlightCard, AnimatedList
│       ├── components/charts/ # Responsive SVG LineChart, BarChart, DonutChart
│       ├── context/        # AuthContext (JWT session + Theme + Units)
│       ├── pages/          # 14 clean, readable pages
│       └── utils/          # api.js, units.js, exportUtils.js
└── docs/
    ├── USER_GUIDE.md
    └── DEVELOPER_DOCS.md
```

# 🟦 BuddyConnect

### Connect. Commute. Stay. Belong.

**A trusted, college-only peer network for Graphic Era University students.**
Find verified roommates, match daily commute routes, discover PGs near campus,
and chat safely with classmates — all inside one mobile-first app.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3-000000?logo=flask&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.14-3776AB?logo=python&logoColor=white)

---

## ✨ What it does

| Feature | Description |
|---|---|
| 🔐 **Student Auth** | Sign up & login restricted to `@geu.edu` / `@gehu.ac.in` emails with strict validation |
| 🛡️ **Community Verification** | Peer-verified identity — 3 verified same-college students must vouch for you |
| 💬 **Direct Messaging** | 1-to-1 chats with inbox, presets, and in-app notifications |
| 🏘️ **Campus Channels** | Create & join topic groups (course, hostel, commute) with group chat |
| 🏠 **Roommate Finder** | Post requirements, filter by budget/area/gender, lifestyle match scores |
| 🚗 **Travel Buddy** | Share commute routes with pickup, destination, seats & vehicle info |
| 🏢 **PG Discovery** | Browse stays, read student reviews, flag outdated listings |
| 🛡️ **Gender Safety Shield** | Privacy-first messaging rules protect female students |

> ⚠️ **Safety first:** BuddyConnect is a *matching & community* platform — not a
> ride-booking or payment service. Always verify student identity in person.

---

## 🛠️ Tech Stack

```
frontend/   React 19 + Vite 8 + Tailwind CSS v4 + lucide-react
backend/    Flask 3 + Flask-CORS  ·  JSON-file persistence (mock_db.json)
```

- **No database server needed** — data lives in `backend/mock_db.json`
- **Polling-based realtime** — messages & group chats auto-refresh
- **PWA-style mobile UI** — phone-frame layout with bottom navigation

---

## 🚀 Getting Started

### 1. Backend (Flask API — port 5050)

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
python app.py
```

API is now live at `http://localhost:5050/api`

### 2. Frontend (React dev server)

```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** (or the port Vite prints) — *not* `index.html` directly.

### Demo accounts

| Name | Email | Password | Status |
|---|---|---|---|
| Aarav Sharma | `aarav@geu.edu` | `password123` | ✅ Verified |
| Priya Patel | `priya@geu.edu` | `password123` | ✅ Verified |
| Rohan Gupta | `rohan@geu.edu` | `password123` | ✅ Verified |
| Ananya Sen | `ananya@geu.edu` | `password123` | ⏳ Unverified |

> 💡 Use the **Profile → Mock Peer Testing Console** to instantly swap users
> and test the verification flow end-to-end.

---

## 📁 Project Structure

```
buddies/
├── backend/
│   ├── app.py            # All REST API endpoints + safety rules
│   ├── database.py       # JSON persistence layer + seed data
│   ├── mock_db.json      # Live database file (auto-created)
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx               # Shell, auth gate, navigation
│   │   ├── context/AppContext.jsx# Global state + all API calls
│   │   ├── components/           # Logo, chat modal, inbox drawer
│   │   └── pages/                # Landing, Dashboard, Roommates,
│   │                             # Travel, PGs, Profile, CampusGroups
│   └── public/                   # PWA assets, images
├── PRD.md               # 🔒 Master requirements (locked)
├── DEVELOPMENT_PLAN.md  # 📋 Phased roadmap with task status
├── HANDOFF.md           # 📌 Live project memory for AI agents
├── DECISIONS.md         # 🧭 Technical decision history
└── README.md
```

---

## 🔌 API Overview

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/login` · `logout` · `switch` · `GET /auth/status` |
| Users | `POST /api/users/signup` |
| Verification | `POST /api/verification/request` · `GET /pending` · `POST /approve` |
| Roommates | `GET/POST /api/roommates` |
| Travel | `GET/POST /api/travel` |
| PGs | `GET /api/pgs` · `POST /api/pgs/:id/review` · `POST /:id/report` |
| Messages | `GET /api/messages/chats` · `GET /chat/:uid` · `POST /send` |
| Groups | `GET/POST /api/groups` · `/:id/join` · `/:id/leave` · `/:id/messages` |

---

## 🛡️ Safety Model

- **Community verification** — only verified students can message from listings,
  review PGs, or create channels.
- **Gender safety shield** — male students cannot *initiate* DMs to female
  students; she must message first. Female phone numbers are masked for male viewers.
- **Privacy masking** — phone numbers hidden unless viewer is verified & permitted.
- **Input validation** — server-side rules for emails (GEU domains only),
  Indian phone format, password strength, budgets, message lengths.

---

## 🤖 Built for multi-agent development

This repo is designed so **any AI coding agent can pick up exactly where the
last one stopped**:

1. Read `PRD.md` → requirements (locked)
2. Read `DEVELOPMENT_PLAN.md` → roadmap & task status
3. Read `HANDOFF.md` → current state & exact next task
4. Read `DECISIONS.md` → why things were built this way

---

## 📝 Scripts

```bash
# Frontend
npm run dev       # dev server
npm run build     # production build → dist/
npm run lint      # eslint
npm run preview   # preview production build

# Backend
python app.py     # run API on :5050
```

---

<p align="center">
  <sub>Made with ❤️ for Graphic Era University students · BuddyConnect</sub>
</p>

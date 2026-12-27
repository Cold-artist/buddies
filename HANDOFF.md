# HANDOFF.md — Live Project Memory

> **EVERY AGENT: READ THIS FILE FIRST** before any development work.
> It must always reflect the ACTUAL state of the codebase — verify, don't assume.

## 1. Current Project Status

- **Product:** BuddyConnect — GEU student-only P2P campus network (roommates,
  commute matching, PG discovery, DM + campus group chat, peer verification).
- **Current phase:** Phase 6 — Integration & Polish (DEVELOPMENT_PLAN.md).
- **Overall completion:** ~85%. All core features (Phases 1–5) implemented and
  verified working locally.
- **Current working task:** T6.4 — finish end-to-end smoke test (mutation flows:
  signup, verification approvals, posting, DM send, group message, PG review).
- **Last completed task:** Documentation system established; git repo initialized
  INSIDE `buddies/` with initial commit `045d21d` (the outer repo at `C:\Users\shubh`
  is the user's home dir — do NOT commit there); API smoke test passed.

## 2. Completed Work

### Backend (`backend/`)
- `app.py` (~866 lines): all REST endpoints implemented —
  - Auth: `/api/auth/status|switch|login|logout`, `/api/users/signup`
  - Verification: `/api/verification/request|pending|approve`
  - Roommates: `GET/POST /api/roommates` (filters: budget, gender, area)
  - Travel: `GET/POST /api/travel` (filters: pickup, destination)
  - PGs: `GET /api/pgs`, `POST /api/pgs/<id>/review`, `POST /api/pgs/<id>/report`
  - DM: `/api/messages/chats`, `/api/messages/chat/<uid>`, `/api/messages/send`
  - Groups: `/api/groups` (GET/POST), `/<id>/join|leave|messages|messages/send`
  - Safety: `can_user_message()`, `mask_phone_for_safety()`, `public_user()`
  - Validation helpers: email domain, Indian phone, name, password strength
- `database.py`: JSON load/save + per-collection helpers; `DEFAULT_DB` seed
  (4 users, 1 pending verification, 2 travel posts, 2 roommate posts,
  2 PG listings, 2 groups, 2 group messages).
- `mock_db.json`: live data file (mutated by the running app — contains real
  current state, may differ from DEFAULT_DB).
- `requirements.txt`: Flask==3.0.3, Flask-CORS==4.0.1, firebase-admin==6.5.0
  (firebase-admin UNUSED).

### Frontend (`frontend/src/`)
- `context/AppContext.jsx`: global state, all API wrappers, auth status fetch,
  DM notify polling (4s) with `prevChatsRef` diffing, group/chat helpers.
- `App.jsx`: auth gate → `Landing`; app shell with header, bottom nav
  (Home/Roommates/Commute/Stays/Profile), inbox drawer, chat modal, toasts.
- `pages/Landing.jsx`: welcome/login/signup panels, live validation,
  quick-fill demo accounts.
- `pages/Dashboard.jsx`: greeting, verification status card, request-verification
  button, peer approval board, segment switcher to CampusGroups.
- `pages/CampusGroups.jsx`: group list, create modal (verified-only in UI),
  join/leave, group chat view with 3s polling.
- `pages/Roommates.jsx`: filters, post form, match-score badges, DM shortcut.
- `pages/Travel.jsx`: route filters, post form, route timeline UI, DM shortcut.
- `pages/PGs.jsx`: listing cards, reviews drawer + review form (verified-only),
  outdated flag button, ≥3-reports warning.
- `pages/Profile.jsx`: profile card, mock signup form, dev user switcher, logout.
- `components/ConversationsDrawer.jsx`: DM inbox with search.
- `components/DirectChatModal.jsx`: chat UI, safety-lock banner, presets,
  masked/unmasked call button.
- `public/`: manifest.json, sw.js, themed_landing_bg.png, icons.

### Verified working (2026-12-27, Devin)
- `cd frontend && npm run build` → success (vite build, ~1.1s).
- `backend/venv/Scripts/python.exe app.py` → serves on port 5050;
  `/api/auth/status` returns seeded users.
- `npm run dev` → Vite on :5173/:5174; page loads (was blank only because
  index.html can't be opened as a file:// — must use dev server/preview).

## 3. Current Work in Progress

- None. Docs setup session ended cleanly; no code changes were made to the app.

## 4. Exact Next Task

**T6.4 — End-to-end smoke test on a fresh `mock_db.json`.**

1. Stop backend; move `backend/mock_db.json` aside; restart
   `venv/Scripts/python.exe app.py` (regenerates seed DB).
2. Via curl or the UI (:5173+), verify: signup → login → request verification →
   approve with 2 other verified users → post roommate + travel → DM exchange
   (check male→female block) → join/create group + send message → PG review +
   outdated flag.
3. Document any failures in §6 and fix under Phase 7 tasks if needed.

**Alternative next tasks (if smoke test passes):** T6.5 root README with run
instructions, then Phase 7 hardening (T7.1 password hashing is highest value).

## 5. Important Technical Context

- **Run commands:**
  - Backend: `cd backend && venv/Scripts/python.exe app.py` → http://localhost:5050
  - Frontend: `cd frontend && npm run dev` → http://localhost:5173 (or next free port)
  - Build check: `cd frontend && npm run build`
- API base URL: `VITE_API_BASE_URL` env or default `http://localhost:5050/api`.
- `CURRENT_USER_ID` is a module-global in app.py — single session, resets on restart.
- Demo accounts: `aarav@geu.edu` / `priya@geu.edu` / `rohan@geu.edu` /
  `ananya@geu.edu`, password `password123` (user_1..user_4; user_4 unverified).
- Safety rules are intentional product requirements — do NOT remove them.
- Git: repo lives at `buddies/.git` (branch `main`). Remote `origin` =
  `https://github.com/Cold-artist/buddies.git` (pushed 2026-12-27; remote had a
  README-only initial commit which was rebased under ours). `.gitignore` excludes
  node_modules, dist, venv, __pycache__. `mock_db.json` IS tracked (live demo
  state). The parent `C:\Users\shubh` is ALSO a git repo — never run git
  commands there; always work inside `buddies/`.

## 5b. Secrets & Env Safety (added 2026-12-27)

- Root `.gitignore` now blocks `.env`, `.env.*` (except `.env.example`),
  `*.pem`, `*.key`, `*.p12`, `service-account*.json`, `firebase-adminsdk*.json`,
  `secrets.json`, `credentials.json`.
- `backend/.env.example` documents `PORT` (+ future `GOOGLE_APPLICATION_CREDENTIALS`).
- `frontend/.env.example` documents `VITE_API_BASE_URL` (Vite auto-loads `.env`).
- No real secrets exist in the repo; only demo seed passwords in `mock_db.json`
  (intentional, documented in PRD §10/DECISIONS D3).
- venv/node_modules/dist were never tracked (verified via `git ls-files`).

## 6. Known Issues and Blockers

- **Plaintext passwords** stored in mock_db.json (D3) — tech debt, Phase 7 T7.1.
- **`reject` action is a no-op** in `/api/verification/approve` (returns success
  but changes nothing) — T7.3.
- **Channel creation verified-check is UI-only** — backend `POST /api/groups`
  doesn't require verified status — T7.2.
- **No delete/edit** for roommate/travel posts — T7.4.
- **No tests** — T7.5.
- `firebase-admin` dependency unused — candidate for removal or future OTP (T8.3).
- `switchUser` endpoint exists for dev testing; keep it (used by Profile console).
- Vite may pick :5174 if :5173 is occupied — not an error.
- Do NOT open `frontend/index.html` directly in a browser — always use the dev
  server or `vite preview` (causes blank page).

## 7. Agent Activity Log

| Date | Agent | Work done |
|---|---|---|
| 2026-12-27 | Devin (SWE-2) | Full project inspection; verified build/backend/dev-server all working; created PRD.md, DEVELOPMENT_PLAN.md, HANDOFF.md, DECISIONS.md; fixed user's "blank page" issue (index.html needs dev server); initialized git repo in buddies/ + initial commit; API smoke test passed (login/roommates/travel/pgs/groups/chats). No app code changed. |

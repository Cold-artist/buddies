# DEVELOPMENT_PLAN.md — BuddyConnect Master Roadmap

> Derived from PRD.md (LOCKED). Follow phases in order. Status labels:
> `[ ]` Not Started · `[~]` In Progress · `[x]` Completed · `[!]` Blocked

## Phase 1: Project Setup — [x] Completed

- [x] T1.1 Scaffold Vite + React frontend (`frontend/`) — React 19, Tailwind v4, lucide-react
- [x] T1.2 Scaffold Flask backend (`backend/`) — Flask 3, Flask-CORS, `app.py` + `database.py`
- [x] T1.3 JSON persistence layer with seed data (`mock_db.json`, `DEFAULT_DB`)
- [x] T1.4 PWA assets: `manifest.json`, `sw.js`, themed landing background

## Phase 2: Authentication & Profiles — [x] Completed

- [x] T2.1 Login endpoint `/api/auth/login` (email+password, plaintext compare)
- [x] T2.2 Signup endpoint `/api/users/signup` with dual-layer validation helpers
- [x] T2.3 Logout + `/api/auth/status` + `/api/auth/switch` (mock user switcher)
- [x] T2.4 Landing page: welcome / login / signup panels, quick-fill demo accounts
- [x] T2.5 Profile page: details card, mock signup form, dev user-switcher console

## Phase 3: Community Verification — [x] Completed

- [x] T3.1 `POST /api/verification/request` → status `pending`
- [x] T3.2 `GET /api/verification/pending` (same-college pending list)
- [x] T3.3 `POST /api/verification/approve` — 3 verified same-college approvals → verified
- [x] T3.4 Dashboard verification card + peer approval board UI

## Phase 4: Safety & Privacy Layer — [x] Completed

- [x] T4.1 `can_user_message()` gender safety shield (male→female requires she messaged first)
- [x] T4.2 `mask_phone_for_safety()` / `public_user()` phone masking
- [x] T4.3 DirectChatModal safety lock UI + masked call button

## Phase 5: Feature Modules — [x] Completed (as scoped in PRD)

- [x] T5.1 Roommates: list/filter/post + lifestyle match score + DM shortcut (`Roommates.jsx`, `/api/roommates`)
- [x] T5.2 Travel Buddy: list/filter/post commute routes + DM shortcut (`Travel.jsx`, `/api/travel`)
- [x] T5.3 PG Discovery: listings, reviews (verified only), outdated flagging (`PGs.jsx`, `/api/pgs`)
- [x] T5.4 Direct Messaging: chats list, history, send, inbox drawer, notification toasts (`/api/messages/*`)
- [x] T5.5 Campus Channels: groups CRUD-lite (create/join/leave), group chat (`CampusGroups.jsx`, `/api/groups/*`)

## Phase 6: Integration & Polish — [~] In Progress

- [x] T6.1 Frontend↔backend wiring via `AppContext.jsx` (API base `localhost:5050/api`)
- [x] T6.2 Polling-based realtime: DMs (4s notify / 3s history), groups (3s), chat history (3s)
- [ ] T6.3 Production build verified (`npm run build` passes) — done ad-hoc, keep green
- [~] T6.4 End-to-end smoke test of every flow on fresh `mock_db.json` (API smoke test passed 2026-12-27: login, roommates, travel, pgs, groups, chats all OK; full UI mutation flows still pending)
- [ ] T6.5 README/run instructions for the repo root (how to start backend + frontend)

## Phase 7: Hardening & Fixes — [ ] Not Started

- [ ] T7.1 Hash passwords before storage (replace plaintext) — see HANDOFF Proposed Changes
- [ ] T7.2 Enforce "verified-only channel creation" server-side in `POST /api/groups`
- [ ] T7.3 Implement or remove dead "reject" branch in `/api/verification/approve`
- [ ] T7.4 Add delete/edit for roommate & travel posts (owner only)
- [ ] T7.5 Basic automated tests for validation + safety rules

## Phase 8: Final Optimization — [ ] Not Started

- [ ] T8.1 Replace JSON-file DB with SQLite if scale requires (decision needed — see DECISIONS.md)
- [ ] T8.2 Optional: websockets/SSE instead of polling
- [ ] T8.3 Optional: real OTP via Firebase (firebase-admin already in requirements)
- [ ] T8.4 PWA install polish + offline fallback

## Rules

- Work top-down; do not skip ahead without owner approval.
- Mark `[~]` when starting a task, `[x]` only after verification.
- Any roadmap change requires owner approval — document reason in HANDOFF.md.

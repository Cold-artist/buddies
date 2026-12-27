# DECISIONS.md — Technical Decision History

> Record of finalized technical choices. Do not re-litigate without documenting why.

## D1 — Stack: React + Vite + Tailwind frontend, Flask + JSON-file backend
- **Decision:** React 19 SPA (Vite 8, Tailwind v4, lucide-react) talking to a Flask
  REST API; persistence in a single `mock_db.json` file via `database.py`.
- **Why:** Demo/prototype scope; zero-infra local run; easy for multiple agents to
  inspect and modify. Matches PRD "local demo" constraint.
- **Alternatives rejected:** Next.js/full-stack framework (overkill), real DB
  (Postgres/Mongo) for MVP (premature), Firebase client SDK (backend-only dep present).

## D2 — Auth: server-global `CURRENT_USER_ID`, no tokens/sessions
- **Decision:** `app.py` keeps `CURRENT_USER_ID` as a module global; frontend stores
  nothing, refetches `/api/auth/status` on load.
- **Why:** Simplest possible demo auth; enables the mock multi-user switcher.
- **Consequence:** Single active user per server; resets on restart. Acceptable for
  demo. Real sessions are a future (post-PRD) concern.

## D3 — Passwords stored plaintext in mock_db.json
- **Decision:** Passwords compared/stored as plaintext.
- **Why:** Demo seed accounts use known passwords (`password123`); hashing was
  deferred. **Tracked as tech debt — see HANDOFF Known Issues / Proposed Changes.**

## D4 — Peer-based community verification (3 approvals)
- **Decision:** Verification requires 3 approvals from verified students of the
  SAME college (`college` string equality).
- **Why:** Core trust mechanic of the product; no admin/authority exists.
- **Note:** `reject` action currently only logs "Feedback recorded" — no state change.

## D5 — Gender safety shield rules
- **Decision:** Male cannot initiate DM to female unless she messaged first;
  female phone masked from male viewers and anonymous users; verified-only phone
  visibility in listings (`phone` replaced with `XXXXXXXXXX` when unverified).
- **Why:** Explicit product/safety requirement — treat as locked behavior.

## D6 — Polling instead of websockets
- **Decision:** `setInterval` polling — group messages 3s, chat history 3s,
  DM notification check 4s, plus `prevChatsRef` timestamp diffing for toasts.
- **Why:** No websocket infra; simple and reliable for demo. SSE/WS is Phase 8 optional.

## D7 — Chat ID scheme
- **Decision:** `chat_id = "{sorted_uid_a}_{sorted_uid_b}"` — order-independent.
- **Why:** Single canonical conversation per pair regardless of initiator.

## D8 — API surface is flat `/api/*` REST, no versioning
- **Decision:** All endpoints under `/api/`, JSON bodies via `json_body()` helper,
  CORS open on `/api/*`.
- **Why:** Small surface; dev-only CORS acceptable for local demo.

## D9 — Match score is client-side heuristic
- **Decision:** Roommate "lifestyle compatibility %" computed in `Roommates.jsx`
  from keyword overlap with user bio (base 75 + 7/common tag, cap 98).
- **Why:** No backend scoring requirement; keeps API simple. Display-only metric.

## D10 — Port convention
- **Decision:** Backend `PORT` env or 5050 (5000 often occupied); frontend expects
  `http://localhost:5050/api` (override via `VITE_API_BASE_URL`).
- **Why:** Port 5000 conflict observed on dev machines.

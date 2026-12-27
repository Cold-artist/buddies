# PRD.md — BuddyConnect Master Project Requirements

> **STATUS: LOCKED.** This file is the single source of truth for project requirements.
> Do not modify without explicit owner approval. Proposed changes go in HANDOFF.md.

## 1. Project Overview

**BuddyConnect** is a college-only peer-to-peer web application (PWA-style mobile UI)
built for students of **Graphic Era University (GEU)**. It helps verified students
find roommates, share daily commute routes, discover PGs/hostels near campus, and
chat safely with classmates.

- Product name shown in UI: **BuddyConnect**
- Tagline: "Connect. Commute. Stay. Belong."
- Positioning: a trusted campus network — NOT a booking/payment/rideshare service.

## 2. Problem

Students new to campus struggle to find trustworthy roommates, commute partners,
and verified accommodation info. Open platforms expose students to strangers and
spam. BuddyConnect solves this by gating the network to a single university,
requiring community-based identity verification, and applying safety rules to
messaging.

## 3. Target Users

- Graphic Era University students only (email domains `@geu.edu`, `@gehu.ac.in`).
- Students seeking roommates, commute buddies, PG reviews, and campus group chats.

## 4. Core Features

### 4.1 Authentication & Profiles
- Sign up with name, GEU email, password, 10-digit Indian phone, gender, course,
  academic year, short bio. College is fixed to "Graphic Era University".
- Login with email + password.
- Logout.
- Profile page showing user details, verification status, and a mock multi-user
  switcher (developer/testing console).
- Strict input validation (see §8).

### 4.2 Community Verification System
- Users start `unverified`; they can request verification (`pending`).
- Verified students from the SAME college can approve requests.
- A request becomes `verified` after **3 approvals** from verified same-college peers.
- Only verified students can: initiate/receive privileged actions such as texting
  from listings, submitting PG reviews, creating campus channels.
- Verified students see phone numbers of other users; unverified viewing is masked.

### 4.3 Gender Safety Shield (DM rules)
- Male students **cannot initiate** direct messages to female students.
- A male CAN message a female only if she has messaged him first in that chat.
- Female phone numbers are masked when viewed by male students or unauthenticated users.
- All other gender combinations are unrestricted.

### 4.4 Direct Messaging (DM)
- 1-to-1 chat between students, initiated from Roommates/Travel listings or inbox.
- Chat list ("Direct Messages" drawer) with last-message preview and timestamps.
- Message history per chat, 500-char limit, polling-based near-real-time updates.
- In-app push-notification toast when a new DM arrives (4s polling).
- Call button (`tel:`) shown only when the recipient's phone is not masked.
- Preset message chips in the chat composer.

### 4.5 Campus Channels (Group Chat)
- Discover/join/leave/create topic-based campus groups (general, course, hostel,
  commute).
- Group chat with member-only read/write, 500-char limit, 3s polling.
- Only verified students can create channels (enforced in UI; backend does not
  currently enforce this — see Known Issues).

### 4.6 Roommate Finder
- Post roommate requirements: monthly budget (₹500–₹50,000), preferred area,
  gender preference (Any/Male/Female), move-in date (not in past), lifestyle tags.
- Filter listings by area (substring), max budget, gender preference.
- Each listing shows author profile, verification badge, budget, and a client-side
  "lifestyle compatibility match score" (75–98%).
- "Text Student Directly" button opens DM (verified users only).

### 4.7 Travel Buddy / Commute Matching
- Post commute routes: pickup area, destination, departure time, seats available
  (1–6), optional vehicle type.
- Filter by pickup area and destination (substring match).
- Visual route timeline UI; seats-left badge; "not a ride-booking service" disclaimer.
- "Text Commute Buddy" button opens DM (verified users only).

### 4.8 PG / Hostel Discovery
- Browse seeded PG listings: photos, approx rent, distance from college, food,
  WiFi, laundry, contact number, last-verified date, student reviews.
- Verified students can submit reviews (rating 1–5 + comment ≤300 chars).
- Any user can flag a listing as outdated; `outdated_reports >= 3` shows a warning.
- Reviews update `last_verified_date`.

## 5. Functional Requirements (summary)

| Area | Requirement |
|---|---|
| Auth | Email+password login; signup restricted to GEU domains; session via server-side `CURRENT_USER_ID` |
| Verification | Peer approval: 3 verified same-college approvals → verified |
| Safety | Gender-based DM initiation block; phone masking for males viewing females |
| Messaging | DM + group chat, polling refresh, char limits |
| Listings | Roommate/travel posts with validation and filters |
| PGs | Read listings, verified reviews, outdated flagging |

## 6. Non-Functional Requirements

- Mobile-first PWA-style UI (max-width phone frame, bottom nav).
- Works locally: Flask backend + Vite React frontend, JSON-file persistence.
- CORS open for `/api/*` in development.
- No real payments, no real OTP, no external ride/booking integrations.

## 7. Technical Stack

- **Frontend:** React 19 + Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`),
  lucide-react icons. Plain `fetch` (no router, no state library).
- **Backend:** Python Flask 3 + Flask-CORS. Single `app.py` (~866 lines).
- **Database:** JSON file `backend/mock_db.json` via `database.py` helpers
  (load/save whole file per mutation). Seeded in `DEFAULT_DB`.
- **Auth:** `firebase-admin` is in requirements.txt but NOT used.
- **Ports:** Backend defaults to `PORT` env or **5050**; frontend dev server
  Vite default **5173** (auto-increments). Frontend API base:
  `VITE_API_BASE_URL` or `http://localhost:5050/api`.

## 8. Validation Rules (enforced server-side, mirrored client-side)

- Name: letters+spaces, 2–50 chars.
- Email: `@geu.edu` or `@gehu.ac.in` only.
- Phone: `^[6-9]\d{9}$`.
- Password: ≥6 chars, letters + digits.
- Bio: ≤150 chars. Messages: ≤500 chars. Review comment: ≤300 chars.
- Roommate budget: ₹500–₹50,000; area 2–50 chars; move-in ≥ today.
- Travel seats: 1–6; pickup/destination 2–50 chars; time 2–30 chars.

## 9. Architecture

```
frontend/ (React SPA, src/pages + src/components + src/context/AppContext.jsx)
    │  fetch → http://localhost:5050/api/*
backend/  (Flask app.py + database.py + mock_db.json)
```

- `AppContext.jsx` centralizes auth state, all API calls, DM/group polling,
  and notification toasts.
- Backend keeps auth in a module-global `CURRENT_USER_ID` (single active session
  per server process — resets on restart).
- `mask_phone_for_safety(viewer, target)` is the single privacy choke point.
- Chat IDs are `sorted_uid1_sorted_uid2`.

## 10. Database (mock_db.json schema)

Keys: `users` (dict by uid), `verification_requests` (list), `travel_posts`,
`roommate_posts`, `pg_listings`, `conversations` (dict by chat_id),
`messages` (list), `groups` (dict), `group_messages` (list).

User fields: uid, name, email, password (PLAINTEXT — known issue), phone, gender,
college, course, year, verification_status (unverified|pending|verified),
verified_by[], bio.

## 11. Limitations & Constraints

- Demo/mock project: plaintext passwords, no OTP, JSON file DB, single global
  session, polling instead of websockets, no tests, no real deployment.
- Gender safety rules are a product requirement, not optional.

## 12. Final Expected Outcome

A working local demo where a developer can: run backend + frontend, sign up/log in
as seeded students, verify profiles via peer approvals, post/find roommates and
commutes, chat via DM and campus channels under the gender safety rules, and
browse/review PG listings — all persisted in `mock_db.json`.

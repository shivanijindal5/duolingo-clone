# Duolingual — Full-Stack Duolingo Web Clone

A pixel-faithful, functional clone of the Duolingo web application built with **Next.js (App Router, TypeScript, Tailwind CSS)** and **Python FastAPI + SQLAlchemy + SQLite**.

## Live Demo
- **Frontend**: https://duolingo-clone-shivani-b518.vercel.app
- **Backend**: https://duolingo-clone-l1z8.onrender.com (API docs: https://duolingo-clone-l1z8.onrender.com/docs)
- **Repo**: https://github.com/shivanijindal5/duolingo-clone

> **Note**: The backend runs on Render's free tier and may take up to a minute to wake up on first load. The SQLite database is ephemeral on free hosting and re-seeds automatically on restart.

## Screenshots

![Learning path](docs/path.png)
*Learning path with unit banners, progress rings, and locked/unlocked skills.*

![Lesson exercise](docs/lesson.png)
*Lesson player with progress bar, hearts, and interactive exercise feedback.*

![Profile](docs/profile.png)
*Profile page showing stats, streak calendar, and achievements.*

![Leaderboard](docs/leaderboard.png)
*Weekly leaderboard with league rankings and promotion/demotion zones.*

## Features
- Learning path with lock/unlock states and progress rings
- 5 exercise types (multiple choice, word bank, match pairs, fill blank, type answer)
- Hearts system with regeneration and gem refill
- XP rewards and daily progress tracking
- Streak tracking with date simulation (dev tools)
- Daily goal with configurable target
- Leaderboard league standings
- Profile with stats and activity calendar
- Functional daily quests with gem-claim rewards
- Interactive shop/practice actions (heart refill/practice)

### Bonus features implemented
- Text-to-speech for exercise prompts/answers
- Achievements/badges
- Ranked leaderboard against seeded users
- Legendary challenge mode
- Dark mode
- Responsive design (desktop + mobile navigation)

## Tech Stack
- **Frontend (`/frontend`)**: Next.js 15 (App Router), TypeScript, Tailwind CSS, Zustand, Lucide Icons, Canvas Confetti, Web Speech API
- **Backend (`/backend`)**: Python 3.10+, FastAPI, SQLAlchemy 2.0, Pydantic v2, SQLite
- **Testing**: `pytest` + FastAPI `TestClient`

---

## Setup Instructions

### 1. Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate  |  macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```
The SQLite database auto-creates tables and runs the idempotent seeder (`app/seed.py`) on startup. You can also run `python -m app.seed` manually.
Interactive API docs are available at `/docs`.

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```
Set `NEXT_PUBLIC_API_URL` in `.env.local` (e.g. `http://localhost:8000/api/v1` for local development).

---

## Architecture Overview

- **Backend (`routers -> services -> repositories -> models`)**:
  - `routers/`: Thin HTTP controllers grouped by domain (`path`, `lessons`, `user`, `hearts`, `gamification`, `dev`).
  - `services/`: Pure business logic for lazy heart regeneration (`hearts_service.py`), streak calculation & date simulation (`streak_service.py`), and server-side exercise grading & progression (`lesson_service.py`).
  - `repositories/`: Isolated SQLAlchemy query functions.
  - `models/`: Normalized SQLite ORM schema with foreign keys and unique constraints.
- **Frontend (`app -> components -> store -> lib`)**:
  - `store/userStore.ts` & `store/lessonStore.ts`: Zustand stores for user stats/settings and active lesson queue (including re-queueing missed exercises).
  - `components/ui/`: Reusable `Button3D` (`border-b-4` press-down), `ProgressBar`, `Modal`, `ToastContainer`, and an original SVG `Mascot`.
  - `components/lesson/`: Modular renderers for all 5 exercise types (`MultipleChoice`, `WordBank`, `MatchPairs`, `FillBlank`, `TypeAnswer`) plus `FeedbackBar` and `LessonComplete`.

---

## Database Schema & ER Diagram

```mermaid
erDiagram
    users ||--|| user_settings : has
    users ||--o{ user_course_progress : tracks
    users ||--o{ user_skill_progress : unlocks
    users ||--o{ user_lesson_completions : logs
    users ||--o{ xp_events : earns
    users ||--o{ daily_activity : records
    users ||--o{ league_memberships : joins
    users ||--o{ user_achievements : unlocks
    courses ||--o{ units : contains
    units ||--o{ skills : contains
    skills ||--o{ lessons : contains
    lessons ||--o{ exercises : contains
    leagues ||--o{ league_memberships : ranks
    achievements ||--o{ user_achievements : awards
```

---

## API Overview (`/api/v1`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/path` | Learning path (units, skills, completion & lock states) |
| `GET` | `/api/v1/lessons/{id}` | Lesson metadata & ordered exercises |
| `POST` | `/api/v1/lessons/{id}/start` | Validate hearts before starting a lesson |
| `POST` | `/api/v1/lessons/{id}/answer` | Server-side grading & heart deduction |
| `POST` | `/api/v1/lessons/{id}/complete` | Award XP, update skill level, unlock next skill, streak & badges |
| `GET` | `/api/v1/me` | Current user profile, lazy-synced hearts, streak, daily XP |
| `GET` | `/api/v1/me/stats` | Activity history & completion count |
| `PATCH` | `/api/v1/settings` | Update daily XP goal, sound toggle, dark mode |
| `POST` | `/api/v1/hearts/refill` | Spend mocked gems to restore 5 hearts |
| `POST` | `/api/v1/hearts/practice` | Earn +1 heart from quick practice |
| `GET` | `/api/v1/leaderboard` | Weekly league standings with promotion/demotion zones |
| `GET` | `/api/v1/achievements` | All achievements and unlock status |
| `POST` | `/api/v1/dev/advance-day` | Shift simulated date offset to test streak increment/reset |
| `POST` | `/api/v1/dev/reset` | Reset and re-seed the SQLite database |

---

## Assumptions & Deployment Notes
- **Authentication**: Assumes a default seeded learner (`alex_rivera`), while supporting `X-User-Id` header injection so multi-user auth can be added without schema changes.
- **Ephemeral SQLite**: On Render/Railway, container disks may reset on redeploy; `app/main.py` runs `init_db_and_seed()` on startup idempotently so the app is always immediately usable.
- **Frontend (Vercel)**: Deploy `/frontend` with `NEXT_PUBLIC_API_URL` pointing to your deployed backend `/api/v1` URL.
- **Backend (Render/Railway)**: Deploy `/backend` using `backend/Dockerfile` and set `CORS_ORIGINS` to your Vercel frontend origin.

## Known limitations
- Render free tier can cold-start (first request may take up to ~1 minute).
- SQLite storage is ephemeral on free hosting and is re-seeded on restart.
- Super/Friends/Speaking/More Languages are placeholder “coming soon” pages/features.

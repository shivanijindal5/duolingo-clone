# Duolingual — Full-Stack Duolingo Web Clone

A pixel-faithful, functional clone of the Duolingo web application built with **Next.js (App Router, TypeScript, Tailwind CSS)** and **Python FastAPI + SQLAlchemy + SQLite**.

## Live Demo
- **Frontend**: https://duolingo-clone-shivani-b518.vercel.app
- **Backend**: https://duolingo-clone-l1z8.onrender.com (API docs: https://duolingo-clone-l1z8.onrender.com/docs)
- **Repo**: https://github.com/shivanijindal5/duolingo-clone

> **Note**: The backend runs on Render's free tier and may take up to a minute to wake up on first load. The SQLite database is ephemeral on free hosting and re-seeds automatically on restart.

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
    users ||--o{ user_skill_progress : tracks
    users ||--o{ user_lesson_completions : completes
    users ||--o{ xp_events : earns
    users ||--o{ daily_activity : records
    users ||--o{ league_memberships : joins
    users ||--o{ user_achievements : unlocks
    users ||--o{ user_quest_claims : claims

    courses ||--o{ units : contains
    courses ||--o{ user_course_progress : enrolls
    units ||--o{ skills : contains
    skills ||--o{ lessons : contains
    skills ||--o{ user_skill_progress : progresses
    lessons ||--o{ exercises : contains
    lessons ||--o{ user_lesson_completions : logs

    leagues ||--o{ league_memberships : ranks
    achievements ||--o{ user_achievements : awards

    users {
        int id PK
        string username
        string display_name
        int total_xp
        int gems
        int current_streak
        int longest_streak
        date last_activity_date
        int hearts
        int max_hearts
        datetime last_heart_lost_at
        int simulated_date_offset_days
    }
    user_settings {
        int user_id PK, FK
        int daily_xp_goal
        bool sound_enabled
        bool dark_mode
    }
    courses {
        int id PK
        string slug
        string title
        string source_language
        string target_language
    }
    units {
        int id PK
        int course_id FK
        int order_index
        string title
        string description
        string color_hex
    }
    skills {
        int id PK
        int unit_id FK
        int order_index
        string title
        string icon_name
        int total_levels
    }
    lessons {
        int id PK
        int skill_id FK
        int order_index
        string title
        int xp_reward
    }
    exercises {
        int id PK
        int lesson_id FK
        int order_index
        string type
        string prompt
        string correct_answer
        string payload_json
        string audio_text
    }
    user_course_progress {
        int id PK
        int user_id FK
        int course_id FK
        bool is_active
    }
    user_skill_progress {
        int id PK
        int user_id FK
        int skill_id FK
        int completed_lessons
        bool is_unlocked
        bool is_legendary
    }
    user_lesson_completions {
        int id PK
        int user_id FK
        int lesson_id FK
        int xp_earned
        float accuracy
        int time_seconds
        bool is_legendary
        datetime completed_at
    }
    xp_events {
        int id PK
        int user_id FK
        int amount
        string source
        datetime created_at
    }
    daily_activity {
        int id PK
        int user_id FK
        date activity_date
        int xp_earned
    }
    leagues {
        int id PK
        string name
        int tier_order
    }
    league_memberships {
        int id PK
        int user_id FK
        int league_id FK
        int weekly_xp
        date week_start
    }
    achievements {
        int id PK
        string key
        string title
        string description
        string icon
        int threshold
    }
    user_achievements {
        int id PK
        int user_id FK
        int achievement_id FK
        datetime unlocked_at
    }
    user_quest_claims {
        int id PK
        int user_id FK
        string quest_key
        date claim_date
        int gems_awarded
        datetime claimed_at
    }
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
| `GET` | `/api/v1/quests` | Today's daily quests with progress, targets, and claim status |
| `POST` | `/api/v1/quests/{id}/claim` | Claim a completed quest's gem reward (once per day) |
| `POST` | `/api/v1/dev/advance-day` | Shift simulated date offset to test streak increment/reset |
| `POST` | `/api/v1/dev/reset` | Reset and re-seed the SQLite database |

---

## Running tests
```bash
cd backend
pytest -v
```

## Environment variables

### Backend (`backend/.env.example`)

| Variable | Description |
| :--- | :--- |
| `DATABASE_URL` | SQLAlchemy database URL (default local SQLite file `sqlite:///./duolingo.db`). |
| `CORS_ORIGINS` | Comma-separated allowed frontend origins for CORS. |
| `HEART_REGEN_MINUTES` | Minutes required to regenerate one heart. |
| `HEART_REFILL_COST_GEMS` | Gem cost to refill hearts to max. |

### Frontend (`frontend/.env.example`)

| Variable | Description |
| :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Base URL for the backend API (e.g. `http://localhost:8000/api/v1`). |

## Assumptions & Deployment Notes
- **Authentication**: Assumes a default seeded learner (`alex_rivera`), while supporting `X-User-Id` header injection so multi-user auth can be added without schema changes.
- **Ephemeral SQLite**: On Render/Railway, container disks may reset on redeploy; `app/main.py` runs `init_db_and_seed()` on startup idempotently so the app is always immediately usable.
- **Frontend (Vercel)**: Deploy `/frontend` with `NEXT_PUBLIC_API_URL` pointing to your deployed backend `/api/v1` URL.
- **Backend (Render/Railway)**: Deploy `/backend` using `backend/Dockerfile` and set `CORS_ORIGINS` to your Vercel frontend origin.

## Known limitations
- Render free tier can cold-start (first request may take up to ~1 minute).
- SQLite storage is ephemeral on free hosting and is re-seeded on restart.
- Super/Friends/Speaking/More Languages are placeholder “coming soon” pages/features.

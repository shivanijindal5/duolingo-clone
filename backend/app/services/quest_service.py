from datetime import date
from sqlalchemy.orm import Session

from app.models.user import User
from app.repositories import gamification_repo
from app.services.streak_service import get_effective_today

QUEST_DEFS = [
    {
        "id": "complete_lesson",
        "title": "Complete 1 lesson",
        "description": "Finish any lesson today.",
        "target": 1,
        "gem_reward": 10,
    },
    {
        "id": "earn_xp",
        "title": "Earn 20 XP",
        "description": "Earn 20 XP before the day ends.",
        "target": 20,
        "gem_reward": 10,
    },
    {
        "id": "perfect_lesson",
        "title": "Perfect lesson",
        "description": "Finish a lesson with no mistakes (100% accuracy).",
        "target": 1,
        "gem_reward": 15,
    },
    {
        "id": "maintain_streak",
        "title": "Maintain your streak",
        "description": "Practice today to keep your streak alive.",
        "target": 1,
        "gem_reward": 5,
    },
]


def get_quest_progress(db: Session, user: User, effective_today: date) -> list[dict]:
    daily = gamification_repo.get_daily_activity(db, user.id, effective_today)
    daily_xp = daily.xp_earned if daily else 0
    lessons_today = gamification_repo.count_completions_on_date(db, user.id, effective_today)
    has_perfect = gamification_repo.has_perfect_completion_on_date(db, user.id, effective_today)
    claims = gamification_repo.get_quest_claims_for_date(db, user.id, effective_today)

    streak_done = user.last_activity_date == effective_today and (user.current_streak > 0 or daily_xp > 0 or lessons_today > 0)

    progress_map = {
        "complete_lesson": lessons_today,
        "earn_xp": daily_xp,
        "perfect_lesson": 1 if has_perfect else 0,
        "maintain_streak": 1 if streak_done else 0,
    }

    quests: list[dict] = []
    for q in QUEST_DEFS:
        progress = min(progress_map[q["id"]], q["target"])
        quests.append(
            {
                "id": q["id"],
                "title": q["title"],
                "description": q["description"],
                "progress": progress,
                "target": q["target"],
                "completed": progress >= q["target"],
                "claimed": q["id"] in claims,
                "gem_reward": q["gem_reward"],
            }
        )
    return quests


def claim_quest(db: Session, user: User, quest_id: str) -> dict:
    effective_today = get_effective_today(user)
    quest_defs = {q["id"]: q for q in QUEST_DEFS}
    if quest_id not in quest_defs:
        raise ValueError("Quest not found")

    existing = gamification_repo.get_quest_claim(db, user.id, quest_id, effective_today)
    if existing is not None:
        return {
            "quest_id": quest_id,
            "claimed": True,
            "gems_awarded": 0,
            "total_gems": user.gems,
            "already_claimed": True,
        }

    quests = get_quest_progress(db, user, effective_today)
    quest = next((q for q in quests if q["id"] == quest_id), None)
    if quest is None or not quest["completed"]:
        raise PermissionError("Quest is not completed yet")

    reward = quest_defs[quest_id]["gem_reward"]
    user.gems += reward
    gamification_repo.create_quest_claim(db, user.id, quest_id, effective_today, reward)
    db.commit()
    db.refresh(user)
    return {
        "quest_id": quest_id,
        "claimed": True,
        "gems_awarded": reward,
        "total_gems": user.gems,
        "already_claimed": False,
    }

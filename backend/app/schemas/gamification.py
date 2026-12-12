from datetime import date, datetime
from pydantic import BaseModel


class LeaderboardEntryOut(BaseModel):
    rank: int
    user_id: int
    username: str
    display_name: str
    avatar_url: str | None
    weekly_xp: int
    is_current_user: bool
    zone: str  # "promotion" | "safe" | "demotion"


class LeaderboardOut(BaseModel):
    league_name: str
    tier_order: int
    week_start: date
    entries: list[LeaderboardEntryOut]


class AchievementOut(BaseModel):
    id: int
    key: str
    title: str
    description: str
    icon: str
    threshold: int
    unlocked: bool
    unlocked_at: datetime | None


class HeartsActionOut(BaseModel):
    hearts: int
    max_hearts: int
    gems: int
    next_heart_in_seconds: int | None


class DevAdvanceDayIn(BaseModel):
    days: int = 1


class DevAdvanceDayOut(BaseModel):
    simulated_date_offset_days: int
    effective_today: date
    current_streak: int

from datetime import date, datetime
from pydantic import BaseModel, Field


class UserSettingsOut(BaseModel):
    daily_xp_goal: int
    sound_enabled: bool
    dark_mode: bool

    model_config = {"from_attributes": True}


class SettingsPatchIn(BaseModel):
    daily_xp_goal: int | None = Field(default=None, ge=10, le=50)
    sound_enabled: bool | None = None
    dark_mode: bool | None = None


class UserMeOut(BaseModel):
    id: int
    username: str
    display_name: str
    avatar_url: str | None
    created_at: datetime
    total_xp: int
    gems: int
    current_streak: int
    longest_streak: int
    last_activity_date: date | None
    effective_today: date
    simulated_date_offset_days: int
    hearts: int
    max_hearts: int
    next_heart_in_seconds: int | None
    daily_xp: int
    league_name: str
    settings: UserSettingsOut


class DailyActivityOut(BaseModel):
    activity_date: date
    xp_earned: int

    model_config = {"from_attributes": True}


class StatsOut(BaseModel):
    total_xp: int
    current_streak: int
    longest_streak: int
    lessons_completed: int
    daily_activity: list[DailyActivityOut]

from datetime import date
from sqlalchemy.orm import Session, joinedload

from app.models.user import User, UserSettings


def get_user_by_id(db: Session, user_id: int) -> User | None:
    return db.query(User).options(joinedload(User.settings)).filter(User.id == user_id).first()


def get_default_user(db: Session) -> User | None:
    return (
        db.query(User)
        .options(joinedload(User.settings))
        .order_by(User.id.asc())
        .first()
    )


def update_settings(
    db: Session,
    settings: UserSettings,
    daily_xp_goal: int | None = None,
    sound_enabled: bool | None = None,
    dark_mode: bool | None = None,
) -> UserSettings:
    if daily_xp_goal is not None:
        settings.daily_xp_goal = daily_xp_goal
    if sound_enabled is not None:
        settings.sound_enabled = sound_enabled
    if dark_mode is not None:
        settings.dark_mode = dark_mode
    db.flush()
    return settings

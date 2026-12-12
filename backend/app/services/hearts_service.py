from datetime import datetime, timedelta, timezone

from app.config import get_settings
from app.models.user import User


def _ensure_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def sync_hearts(user: User, now: datetime | None = None, regen_minutes: int | None = None) -> int | None:
    """Lazily regenerate hearts based on elapsed time since last_heart_lost_at.

    Returns seconds until the next heart regenerates, or None if already full.
    """
    current_time = _ensure_utc(now or datetime.now(timezone.utc))
    interval_minutes = regen_minutes if regen_minutes is not None else get_settings().heart_regen_minutes
    interval_seconds = interval_minutes * 60

    if user.hearts >= user.max_hearts:
        user.hearts = user.max_hearts
        user.last_heart_lost_at = None
        return None

    if user.last_heart_lost_at is None:
        user.last_heart_lost_at = current_time
        return interval_seconds

    last_lost = _ensure_utc(user.last_heart_lost_at)
    elapsed = max(0.0, (current_time - last_lost).total_seconds())
    gained = int(elapsed // interval_seconds)

    if gained > 0:
        user.hearts = min(user.max_hearts, user.hearts + gained)
        if user.hearts >= user.max_hearts:
            user.last_heart_lost_at = None
            return None
        user.last_heart_lost_at = last_lost + timedelta(seconds=gained * interval_seconds)
        elapsed = (current_time - user.last_heart_lost_at).total_seconds()

    remaining = max(1, int(interval_seconds - elapsed))
    return remaining


def deduct_heart(user: User, now: datetime | None = None) -> None:
    current_time = _ensure_utc(now or datetime.now(timezone.utc))
    sync_hearts(user, now=current_time)
    if user.hearts > 0:
        user.hearts -= 1
    if user.hearts < user.max_hearts and user.last_heart_lost_at is None:
        user.last_heart_lost_at = current_time


def refill_hearts_with_gems(user: User, cost_gems: int | None = None) -> None:
    cost = cost_gems if cost_gems is not None else get_settings().heart_refill_cost_gems
    if user.hearts >= user.max_hearts:
        raise ValueError("Hearts are already full")
    if user.gems < cost:
        raise ValueError("Not enough gems to refill hearts")
    user.gems -= cost
    user.hearts = user.max_hearts
    user.last_heart_lost_at = None


def earn_heart_from_practice(user: User) -> None:
    if user.hearts < user.max_hearts:
        user.hearts += 1
    if user.hearts >= user.max_hearts:
        user.last_heart_lost_at = None

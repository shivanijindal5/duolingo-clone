from datetime import date, timedelta

from app.models.user import User


def get_effective_today(user: User, base_today: date | None = None) -> date:
    today = base_today or date.today()
    return today + timedelta(days=user.simulated_date_offset_days)


def sync_streak_on_read(user: User, today: date) -> None:
    """Reset streak to 0 if the user missed at least one full calendar day."""
    if user.last_activity_date is None:
        user.current_streak = 0
        return
    if user.last_activity_date < today - timedelta(days=1):
        user.current_streak = 0


def record_activity_streak(user: User, today: date) -> bool:
    """Update streak when a lesson is completed on `today`. Returns True if streak incremented/started."""
    if user.last_activity_date == today:
        return False

    if user.last_activity_date == today - timedelta(days=1):
        user.current_streak += 1
    else:
        user.current_streak = 1

    if user.current_streak > user.longest_streak:
        user.longest_streak = user.current_streak

    user.last_activity_date = today
    return True

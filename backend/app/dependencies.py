from typing import Generator
from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.user import User
from app.repositories import user_repo
from app.services.hearts_service import sync_hearts
from app.services.streak_service import get_effective_today, sync_streak_on_read


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_current_user(
    db: Session = Depends(get_db),
    x_user_id: int | None = Header(default=None, alias="X-User-Id"),
) -> User:
    if x_user_id is not None:
        user = user_repo.get_user_by_id(db, x_user_id)
        if user is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    else:
        user = user_repo.get_default_user(db)
        if user is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No seeded user found")

    sync_hearts(user)
    sync_streak_on_read(user, get_effective_today(user))
    db.commit()
    return user

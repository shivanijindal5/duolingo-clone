from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db
from app.models.user import User
from app.repositories import course_repo, gamification_repo
from app.schemas.course import PathOut, SkillOut, UnitOut

router = APIRouter(tags=["path"])


@router.get("/path", response_model=PathOut)
def get_learning_path(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    course = course_repo.get_active_course_tree(db)
    if course is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No active course found")

    progress_map = gamification_repo.get_skill_progress_map(db, user.id)
    units_out: list[UnitOut] = []

    for unit in course.units:
        skills_out: list[SkillOut] = []
        for skill in unit.skills:
            prog = progress_map.get(skill.id)
            completed = prog.completed_lessons if prog else 0
            is_unlocked = prog.is_unlocked if prog else False
            is_legendary = prog.is_legendary if prog else False

            if completed >= skill.total_levels:
                state = "completed"
            elif is_unlocked:
                state = "available"
            else:
                state = "locked"

            lessons = sorted(skill.lessons, key=lambda l: l.order_index)
            next_lesson_id = None
            if lessons:
                idx = min(completed, len(lessons) - 1)
                next_lesson_id = lessons[idx].id

            skills_out.append(
                SkillOut(
                    id=skill.id,
                    unit_id=unit.id,
                    order_index=skill.order_index,
                    title=skill.title,
                    icon_name=skill.icon_name,
                    total_levels=skill.total_levels,
                    completed_lessons=completed,
                    is_unlocked=is_unlocked,
                    is_legendary=is_legendary,
                    state=state,
                    next_lesson_id=next_lesson_id,
                )
            )
        units_out.append(
            UnitOut(
                id=unit.id,
                order_index=unit.order_index,
                title=unit.title,
                description=unit.description,
                color_hex=unit.color_hex,
                skills=skills_out,
            )
        )

    return PathOut(
        course_id=course.id,
        course_title=course.title,
        source_language=course.source_language,
        target_language=course.target_language,
        units=units_out,
    )

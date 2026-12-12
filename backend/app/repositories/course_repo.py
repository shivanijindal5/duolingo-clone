from sqlalchemy.orm import Session, joinedload

from app.models.course import Course, Exercise, Lesson, Skill, Unit


def get_active_course_tree(db: Session) -> Course | None:
    return (
        db.query(Course)
        .options(
            joinedload(Course.units)
            .joinedload(Unit.skills)
            .joinedload(Skill.lessons)
        )
        .first()
    )


def get_lesson_with_exercises(db: Session, lesson_id: int) -> Lesson | None:
    return (
        db.query(Lesson)
        .options(
            joinedload(Lesson.exercises),
            joinedload(Lesson.skill).joinedload(Skill.unit),
        )
        .filter(Lesson.id == lesson_id)
        .first()
    )


def get_exercise_by_id(db: Session, exercise_id: int, lesson_id: int) -> Exercise | None:
    return (
        db.query(Exercise)
        .filter(Exercise.id == exercise_id, Exercise.lesson_id == lesson_id)
        .first()
    )


def get_ordered_skills_for_course(db: Session, course_id: int) -> list[Skill]:
    return (
        db.query(Skill)
        .join(Unit, Skill.unit_id == Unit.id)
        .filter(Unit.course_id == course_id)
        .order_by(Unit.order_index.asc(), Skill.order_index.asc())
        .all()
    )

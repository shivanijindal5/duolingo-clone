import json
from datetime import date, timedelta
from sqlalchemy.orm import Session

from app.database import Base, SessionLocal, engine
from app.models import (
    Achievement,
    Course,
    DailyActivity,
    Exercise,
    ExerciseType,
    League,
    LeagueMembership,
    Lesson,
    Skill,
    Unit,
    User,
    UserAchievement,
    UserCourseProgress,
    UserSettings,
    UserSkillProgress,
)


def _ex(
    order: int,
    ex_type: ExerciseType,
    prompt: str,
    correct_answer: str,
    payload: dict,
    audio_text: str | None = None,
) -> dict:
    return {
        "order_index": order,
        "type": ex_type,
        "prompt": prompt,
        "correct_answer": correct_answer,
        "payload_json": json.dumps(payload),
        "audio_text": audio_text,
    }


def _build_lesson_exercises(topic_items: list[tuple[str, str, list[str]]]) -> list[dict]:
    """Generate 8 varied exercises across all 5 types from a list of (es, en, distractors)."""
    w1_es, w1_en, d1 = topic_items[0]
    w2_es, w2_en, d2 = topic_items[1]
    w3_es, w3_en, d3 = topic_items[2]
    w4_es, w4_en, d4 = topic_items[3]

    words_1 = w1_es.split()
    blank_target = words_1[-1].strip(".!?")
    blank_sentence = " ".join(words_1[:-1] + ["___"]) if len(words_1) > 1 else "___"

    words_2 = w2_es.split()
    bank_tiles = list(dict.fromkeys(words_2 + d2[:2]))

    return [
        _ex(
            1,
            ExerciseType.MULTIPLE_CHOICE,
            f'Which one means "{w1_en}"?',
            w1_es,
            {"options": [w1_es] + d1[:3]},
            audio_text=w1_es,
        ),
        _ex(
            2,
            ExerciseType.WORD_BANK,
            f'Translate to Spanish: "{w2_en}"',
            w2_es,
            {"tiles": bank_tiles},
            audio_text=w2_es,
        ),
        _ex(
            3,
            ExerciseType.MATCH_PAIRS,
            "Tap the matching pairs",
            json.dumps({w1_es: w1_en, w2_es: w2_en, w3_es: w3_en, w4_es: w4_en}),
            {
                "left": [w1_es, w2_es, w3_es, w4_es],
                "right": [w3_en, w1_en, w4_en, w2_en],
            },
        ),
        _ex(
            4,
            ExerciseType.FILL_BLANK,
            f'Complete the sentence for "{w1_en}": {blank_sentence}',
            blank_target,
            {"options": [blank_target] + d1[:3]},
            audio_text=w1_es,
        ),
        _ex(
            5,
            ExerciseType.TYPE_ANSWER,
            f'Type the Spanish for "{w3_en}"',
            w3_es,
            {"hint": w3_es[:2] + "..."},
            audio_text=w3_es,
        ),
        _ex(
            6,
            ExerciseType.MULTIPLE_CHOICE,
            f'What does "{w4_es}" mean?',
            w4_en,
            {"options": [w4_en] + d4[:3]},
            audio_text=w4_es,
        ),
        _ex(
            7,
            ExerciseType.WORD_BANK,
            f'Translate to Spanish: "{w3_en}"',
            w3_es,
            {"tiles": list(dict.fromkeys(w3_es.split() + d3[:2]))},
            audio_text=w3_es,
        ),
        _ex(
            8,
            ExerciseType.TYPE_ANSWER,
            f'Type the Spanish for "{w4_en}"',
            w4_es,
            {"hint": w4_es[:2] + "..."},
            audio_text=w4_es,
        ),
    ]


COURSE_BLUEPRINT = [
    {
        "order": 1,
        "title": "Unit 1: Foundations",
        "description": "Greet people, introduce yourself, and use everyday expressions.",
        "color": "#58CC02",
        "skills": [
            (
                "Basics 1",
                "sparkles",
                [
                    ("El hombre", "The man", ["La mujer", "El niño", "La casa"]),
                    ("La mujer bebe agua", "The woman drinks water", ["pan", "leche"]),
                    ("Yo soy un niño", "I am a boy", ["niña", "hombre"]),
                    ("La niña come pan", "The girl eats bread", ["The boy runs", "The man sleeps", "The dog drinks"]),
                ],
            ),
            (
                "Greetings",
                "hand",
                [
                    ("Buenos días", "Good morning", ["Buenas noches", "Hasta luego", "Adiós"]),
                    ("Hola, ¿cómo estás?", "Hello, how are you?", ["bien", "gracias"]),
                    ("Mucho gusto", "Nice to meet you", ["hasta", "mañana"]),
                    ("Buenas noches", "Good night", ["Good morning", "See you later", "Thank you"]),
                ],
            ),
            (
                "Common Phrases",
                "message",
                [
                    ("Muchas gracias", "Thank you very much", ["De nada", "Por favor", "Lo siento"]),
                    ("Por favor, agua", "Water, please", ["pan", "café"]),
                    ("De nada", "You are welcome", ["hola", "adiós"]),
                    ("Lo siento", "I am sorry", ["Excuse me", "Good luck", "See you"]),
                ],
            ),
        ],
    },
    {
        "order": 2,
        "title": "Unit 2: Food & Family",
        "description": "Order at a cafe, name foods, and talk about your family.",
        "color": "#CE82FF",
        "skills": [
            (
                "Food & Drink",
                "utensils",
                [
                    ("Una taza de café", "A cup of coffee", ["Un vaso de leche", "Un plato de arroz", "Una manzana roja"]),
                    ("Yo quiero pan", "I want bread", ["queso", "agua"]),
                    ("La manzana es roja", "The apple is red", ["verde", "azul"]),
                    ("El jugo de naranja", "The orange juice", ["The apple pie", "The hot tea", "The cold milk"]),
                ],
            ),
            (
                "Family",
                "users",
                [
                    ("Mi madre es amable", "My mother is kind", ["Mi padre es alto", "Mi hermano lee", "Tu abuela cocina"]),
                    ("Tengo dos hermanos", "I have two brothers", ["hermanas", "primos"]),
                    ("Mi familia es grande", "My family is big", ["pequeña", "feliz"]),
                    ("El abuelo lee", "The grandfather reads", ["The uncle writes", "The cousin runs", "The sister sings"]),
                ],
            ),
            (
                "Restaurant",
                "coffee",
                [
                    ("La cuenta, por favor", "The bill, please", ["El menú, por favor", "Una mesa para dos", "Más agua, por favor"]),
                    ("Quiero una mesa", "I want a table", ["silla", "sopa"]),
                    ("La comida está deliciosa", "The food is delicious", ["fría", "cara"]),
                    ("Un vaso de agua", "A glass of water", ["A cup of tea", "A plate of pasta", "A slice of cake"]),
                ],
            ),
        ],
    },
    {
        "order": 3,
        "title": "Unit 3: City & Routine",
        "description": "Ask for directions, shop, and describe your daily schedule.",
        "color": "#00CD9C",
        "skills": [
            (
                "Travel",
                "plane",
                [
                    ("Dónde está el hotel", "Where is the hotel", ["Dónde está el tren", "Cuál es tu boleto", "Cuándo sale el bus"]),
                    ("Necesito un taxi", "I need a taxi", ["metro", "mapa"]),
                    ("El aeropuerto está lejos", "The airport is far", ["cerca", "aquí"]),
                    ("El boleto de tren", "The train ticket", ["The bus stop", "The city map", "The passport"]),
                ],
            ),
            (
                "Daily Routine",
                "clock",
                [
                    ("Me despierto temprano", "I wake up early", ["Me duermo tarde", "Trabajo mucho", "Estudio español"]),
                    ("Voy al trabajo", "I go to work", ["escuela", "casa"]),
                    ("Ceno con amigos", "I eat dinner with friends", ["familia", "tiempo"]),
                    ("Leo un libro", "I read a book", ["I write a letter", "I watch a movie", "I cook dinner"]),
                ],
            ),
            (
                "Shopping",
                "bag",
                [
                    ("Cuánto cuesta esto", "How much does this cost", ["Dónde está la caja", "Qué talla tienes", "Puedo pagar aquí"]),
                    ("Quiero comprar zapatos", "I want to buy shoes", ["camisa", "sombrero"]),
                    ("La tienda está abierta", "The store is open", ["cerrada", "lejos"]),
                    ("Una camisa azul", "A blue shirt", ["A red jacket", "A green hat", "A black coat"]),
                ],
            ),
        ],
    },
    {
        "order": 4,
        "title": "Unit 4: Stories & Opinions",
        "description": "Share hobbies, talk about the weather, and describe past events.",
        "color": "#1CB0F6",
        "skills": [
            (
                "Hobbies",
                "music",
                [
                    ("Me gusta escuchar música", "I like to listen to music", ["Me gusta ver cine", "Prefiero leer libros", "Quiero jugar fútbol"]),
                    ("Toco la guitarra", "I play the guitar", ["piano", "violín"]),
                    ("Pintamos los sábados", "We paint on Saturdays", ["domingos", "lunes"]),
                    ("Correr en el parque", "Running in the park", ["Swimming in the pool", "Hiking in the hills", "Dancing at home"]),
                ],
            ),
            (
                "Weather",
                "sun",
                [
                    ("Hoy hace mucho sol", "Today it is very sunny", ["Hoy llueve mucho", "Hace mucho frío", "Hay mucho viento"]),
                    ("Mañana va a llover", "Tomorrow it will rain", ["nevar", "soplar"]),
                    ("Hace frío en invierno", "It is cold in winter", ["verano", "otoño"]),
                    ("El cielo está despejado", "The sky is clear", ["The clouds are dark", "The storm is loud", "The snow is white"]),
                ],
            ),
            (
                "Past Tense",
                "history",
                [
                    ("Ayer visité el museo", "Yesterday I visited the museum", ["Hoy visito el parque", "Mañana iré al cine", "Siempre leo aquí"]),
                    ("Comimos tacos ayer", "We ate tacos yesterday", ["mañana", "hoy"]),
                    ("Ella escribió una carta", "She wrote a letter", ["libro", "nota"]),
                    ("Viajamos a Madrid", "We traveled to Madrid", ["We live in Lima", "They walked home", "I stayed inside"]),
                ],
            ),
        ],
    },
]


def seed_database(db: Session) -> None:
    if db.query(Course).first() is not None:
        return

    today = date.today()
    week_start = today - timedelta(days=today.weekday())

    # 1. Leagues
    leagues = [
        League(name="Bronze", tier_order=1),
        League(name="Silver", tier_order=2),
        League(name="Gold", tier_order=3),
        League(name="Sapphire", tier_order=4),
        League(name="Diamond", tier_order=5),
    ]
    db.add_all(leagues)
    db.flush()
    silver_league = leagues[1]

    # 2. Achievements
    achievements = [
        Achievement(key="first_lesson", title="First Steps", description="Complete your first lesson", icon="award", threshold=1),
        Achievement(key="perfect_lesson", title="Perfectionist", description="Finish a lesson with 100% accuracy", icon="sparkles", threshold=100),
        Achievement(key="wildfire_3", title="Wildfire", description="Reach a 3-day learning streak", icon="flame", threshold=3),
        Achievement(key="sage_500", title="Sage", description="Earn 500 total XP", icon="crown", threshold=500),
        Achievement(key="legendary_1", title="Legend", description="Complete a Legendary challenge", icon="trophy", threshold=1),
    ]
    db.add_all(achievements)
    db.flush()

    # 3. Default learner + Leaderboard peers
    learner = User(
        username="alex_rivera",
        display_name="Alex Rivera",
        total_xp=145,
        gems=500,
        current_streak=2,
        longest_streak=4,
        last_activity_date=today - timedelta(days=1),
        hearts=5,
        max_hearts=5,
    )
    db.add(learner)
    db.flush()

    db.add(UserSettings(user_id=learner.id, daily_xp_goal=20, sound_enabled=True, dark_mode=False))
    db.add(UserAchievement(user_id=learner.id, achievement_id=achievements[0].id))

    for offset, xp in [(4, 20), (3, 35), (2, 15), (1, 30)]:
        db.add(DailyActivity(user_id=learner.id, activity_date=today - timedelta(days=offset), xp_earned=xp))

    peers = [
        ("maya_lin", "Maya Lin", 290),
        ("lucas_silva", "Lucas Silva", 245),
        ("sofia_chen", "Sofia Chen", 210),
        ("noah_kim", "Noah Kim", 180),
        ("emma_jones", "Emma Jones", 130),
        ("liam_patel", "Liam Patel", 105),
        ("chloe_martin", "Chloe Martin", 80),
        ("ethan_wright", "Ethan Wright", 55),
        ("zara_ali", "Zara Ali", 25),
    ]
    db.add(LeagueMembership(user_id=learner.id, league_id=silver_league.id, weekly_xp=145, week_start=week_start))
    for uname, dname, wxp in peers:
        peer = User(username=uname, display_name=dname, total_xp=wxp * 2, gems=200, current_streak=3, longest_streak=5)
        db.add(peer)
        db.flush()
        db.add(UserSettings(user_id=peer.id, daily_xp_goal=20, sound_enabled=True, dark_mode=False))
        db.add(LeagueMembership(user_id=peer.id, league_id=silver_league.id, weekly_xp=wxp, week_start=week_start))

    # 4. Spanish Course -> Units -> Skills -> Lessons -> Exercises
    course = Course(
        slug="spanish-en",
        title="Spanish for English Speakers",
        source_language="English",
        target_language="Spanish",
    )
    db.add(course)
    db.flush()
    db.add(UserCourseProgress(user_id=learner.id, course_id=course.id, is_active=True))

    all_skills: list[Skill] = []
    for unit_data in COURSE_BLUEPRINT:
        unit = Unit(
            course_id=course.id,
            order_index=unit_data["order"],
            title=unit_data["title"],
            description=unit_data["description"],
            color_hex=unit_data["color"],
        )
        db.add(unit)
        db.flush()

        for s_idx, (skill_title, icon_name, topic_items) in enumerate(unit_data["skills"], start=1):
            skill = Skill(
                unit_id=unit.id,
                order_index=s_idx,
                title=skill_title,
                icon_name=icon_name,
                total_levels=3,
            )
            db.add(skill)
            db.flush()
            all_skills.append(skill)

            for l_idx in range(1, 4):
                lesson = Lesson(
                    skill_id=skill.id,
                    order_index=l_idx,
                    title=f"{skill_title} — Lesson {l_idx}",
                    xp_reward=15,
                )
                db.add(lesson)
                db.flush()

                rotated = topic_items[(l_idx - 1) :] + topic_items[: (l_idx - 1)]
                for ex_data in _build_lesson_exercises(rotated):
                    db.add(Exercise(lesson_id=lesson.id, **ex_data))

    # 5. Learner skill progress: Skill 1 completed (3/3), Skill 2 unlocked & in-progress (1/3)
    for idx, skill in enumerate(all_skills):
        if idx == 0:
            db.add(UserSkillProgress(user_id=learner.id, skill_id=skill.id, completed_lessons=3, is_unlocked=True))
        elif idx == 1:
            db.add(UserSkillProgress(user_id=learner.id, skill_id=skill.id, completed_lessons=1, is_unlocked=True))
        else:
            db.add(UserSkillProgress(user_id=learner.id, skill_id=skill.id, completed_lessons=0, is_unlocked=False))

    db.commit()


def init_db_and_seed() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()


if __name__ == "__main__":
    init_db_and_seed()
    print("Database initialized and seeded successfully.")

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routers import dev, gamification, hearts, lessons, path, quests, user
from app.seed import init_db_and_seed


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db_and_seed()
    yield


settings = get_settings()

app = FastAPI(
    title="Duolingo Clone API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

API_PREFIX = "/api/v1"
app.include_router(path.router, prefix=API_PREFIX)
app.include_router(lessons.router, prefix=API_PREFIX)
app.include_router(user.router, prefix=API_PREFIX)
app.include_router(hearts.router, prefix=API_PREFIX)
app.include_router(gamification.router, prefix=API_PREFIX)
app.include_router(quests.router, prefix=API_PREFIX)
app.include_router(dev.router, prefix=API_PREFIX)


@app.get("/health")
def health_check():
    return {"status": "ok"}

"""Stagedoor API: concert ticket booking."""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  (registers tables on Base.metadata)
from app.config import get_settings
from app.database import Base, engine
from app.errors import register_exception_handlers
from app.routers import auth, bookings, events


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Creates missing tables on startup. For production schema changes, use migrations (e.g. Alembic).
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="Stagedoor API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origin_list,
    allow_methods=["*"],
    allow_headers=["*"],
)
register_exception_handlers(app)

app.include_router(auth.router)
app.include_router(events.router)
app.include_router(bookings.router)


@app.get("/api/health", tags=["meta"])
def health():
    return {"status": "ok"}

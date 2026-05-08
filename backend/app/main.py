# main.py — The entry point of our FastAPI application

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# FIX 1: Use flat imports (no ".." or "..") because we run uvicorn from inside /app
from database import engine, Base
import models  # import so SQLAlchemy registers all table definitions

# FIX 2: Import the router OBJECTS, not the modules
from routers.auth import router as auth_router
from routers.users import router as users_router
from routers.tasks import router as tasks_router

# Create all DB tables on startup (safe — skips if tables already exist)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Mini Enterprise Collaboration App",
    description="Phase 1 — Task Management with Role-Based Access",
    version="1.0.0"
)

# CORS — allows React frontend (port 3000) to talk to this backend (port 8000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# FIX 3: Register the .router objects, not the modules themselves
app.include_router(auth_router)
app.include_router(users_router)
app.include_router(tasks_router)


@app.get("/")
def root():
    return {"message": "Task Management API is running ✅"}

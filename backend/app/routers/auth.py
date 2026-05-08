# routers/auth.py — Handles /auth/register, /auth/login, /auth/me

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from auth import hash_password, verify_password, create_access_token
from dependencies import get_current_user
import models, schemas

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/register", response_model=schemas.UserOut)
def register(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    """Register a new user"""

    # Check if email already exists
    existing = db.query(models.User).filter(models.User.email == user_data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    # Validate role
    if user_data.role not in ("admin", "manager", "employee"):
        raise HTTPException(status_code=400, detail="Role must be admin, manager, or employee")

    # Create user with hashed password
    new_user = models.User(
        name            = user_data.name,
        email           = user_data.email,
        hashed_password = hash_password(user_data.password),  # never store plain password
        role            = user_data.role,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)  # reload from DB to get auto-generated id, timestamps
    return new_user


@router.post("/login", response_model=schemas.Token)
def login(credentials: schemas.LoginRequest, db: Session = Depends(get_db)):
    """Login and receive a JWT token"""

    user = db.query(models.User).filter(models.User.email == credentials.email).first()

    # Single error message — don't reveal whether email or password was wrong (security best practice)
    if not user or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is inactive")

    token = create_access_token(data={"sub": user.email})
    return {"access_token": token, "token_type": "bearer"}


@router.get("/me", response_model=schemas.UserOut)
def get_me(current_user: models.User = Depends(get_current_user)):
    """Return the currently logged-in user's details"""
    return current_user

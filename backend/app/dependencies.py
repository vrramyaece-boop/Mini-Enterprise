# dependencies.py — Reusable guards for protected routes
# Think of these as "middleware" that runs before each protected API

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from database import get_db
from auth import decode_access_token
import models

# Tells FastAPI: "look for the token in the Authorization header"
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> models.User:
    """
    Reads JWT token → finds the user in DB → returns the user object.
    Used in every protected route.
    """
    email = decode_access_token(token)

    if not email:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )

    user = db.query(models.User).filter(models.User.email == email).first()

    if not user or not user.is_active:
        raise HTTPException(status_code=404, detail="User not found or inactive")

    return user


def require_admin(current_user: models.User = Depends(get_current_user)):
    """Only allow admins through"""
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user


def require_manager_or_admin(current_user: models.User = Depends(get_current_user)):
    """Allow admins and managers — block employees"""
    if current_user.role not in ("admin", "manager"):
        raise HTTPException(status_code=403, detail="Manager or Admin access required")
    return current_user

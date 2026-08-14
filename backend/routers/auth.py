from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from datetime import timedelta, datetime
from sqlmodel import Session, select
import secrets

import security
from database import get_session
import models.user

router = APIRouter(prefix="/api/auth", tags=["auth"])

class LoginRequest(BaseModel):
    username: str
    password: str

class RegisterRequest(BaseModel):
    activation_key: str
    username: str
    password: str

class InviteRequest(BaseModel):
    role: models.user.UserRole

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str

@router.post("/login", response_model=Token)
async def login(req: LoginRequest, session: Session = Depends(get_session)):
    user = session.exec(select(models.user.User).where(models.user.User.username == req.username)).first()
    
    if not user or not user.is_active or not security.verify_password(req.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # ── Key expiry check ───────────────────────────────────────────────
    if user.key_expires_at and datetime.utcnow() > user.key_expires_at:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="KEY_EXPIRED",
        )
        
    access_token_expires = timedelta(minutes=security.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = security.create_access_token(
        data={"sub": user.username, "role": user.role}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer", "role": user.role}


@router.post("/register")
async def register(req: RegisterRequest, session: Session = Depends(get_session)):
    # Check if username exists
    existing_user = session.exec(select(models.user.User).where(models.user.User.username == req.username)).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Username already exists")

    # Validate Activation Key
    invite = session.exec(select(models.user.Invitation).where(models.user.Invitation.activation_key == req.activation_key)).first()
    if not invite or invite.is_used:
        raise HTTPException(status_code=400, detail="Invalid or expired activation key")
    
    # Calculate expiration based on validity_minutes
    expires_at = None
    if invite.validity_minutes:
        expires_at = datetime.utcnow() + timedelta(minutes=invite.validity_minutes)

    # Create User — inherit key expiry from invitation
    new_user = models.user.User(
        username=req.username,
        password_hash=security.get_password_hash(req.password),
        role=invite.role,
        key_expires_at=expires_at,
        super_user_id=invite.created_by if invite.role != models.user.UserRole.SUPER_USER else None
    )
    
    # Mark invite as used
    invite.is_used = True
    invite.used_at = datetime.utcnow()

    session.add(new_user)
    session.add(invite)
    session.commit()
    session.refresh(new_user)

    if new_user.role == models.user.UserRole.SUPER_USER:
        new_user.super_user_id = new_user.id
        session.add(new_user)
        session.commit()
    
    return {"message": "User registered successfully"}


@router.post("/invite")
async def create_invite(
    req: InviteRequest, 
    current_user: models.user.User = Depends(security.require_super_user),
    session: Session = Depends(get_session)
):
    """Super User only: Generate a new invitation key for a specific role."""
    if req.role == models.user.UserRole.SUPER_USER:
        raise HTTPException(status_code=400, detail="Cannot invite another Super User")

    # Format: VEDA-XXXX-XXXX
    key = f"VEDA-{secrets.token_hex(2).upper()}-{secrets.token_hex(2).upper()}"
    
    invite = models.user.Invitation(
        activation_key=key,
        role=req.role,
        created_by=current_user.id
    )
    session.add(invite)
    session.commit()
    
    return {"activation_key": key, "role": req.role}


@router.get("/status")
async def check_status(current_user: models.user.User = Depends(security.get_current_user)):
    """Returns basic details about the currently logged in user."""
    return {"username": current_user.username, "role": current_user.role}


class CreateUserRequest(BaseModel):
    username: str
    password: str
    role: models.user.UserRole


@router.get("/users")
async def list_users(
    current_user: models.user.User = Depends(security.require_super_user),
    session: Session = Depends(get_session)
):
    """Super User only: List all users belonging to this tenant."""
    users = session.exec(select(models.user.User).where(models.user.User.super_user_id == current_user.super_user_id)).all()
    return [{"id": u.id, "username": u.username, "role": u.role, "is_active": u.is_active, "created_at": u.created_at} for u in users]


@router.post("/users")
async def create_user(
    req: CreateUserRequest,
    current_user: models.user.User = Depends(security.require_super_user),
    session: Session = Depends(get_session)
):
    """Super User only: Directly create a user. Max 3 users total per tenant."""
    if req.role == models.user.UserRole.SUPER_USER:
        raise HTTPException(status_code=400, detail="Cannot directly create a Super User account")

    total = len(session.exec(select(models.user.User).where(models.user.User.super_user_id == current_user.super_user_id)).all())
    if total >= 3:
        raise HTTPException(status_code=400, detail="User limit reached. Maximum 3 users allowed.")

    existing = session.exec(select(models.user.User).where(models.user.User.username == req.username)).first()
    if existing:
        raise HTTPException(status_code=400, detail="Username already exists")

    new_user = models.user.User(
        username=req.username,
        password_hash=security.get_password_hash(req.password),
        role=req.role,
        super_user_id=current_user.super_user_id
    )
    session.add(new_user)
    session.commit()
    return {"message": f"User '{req.username}' created successfully", "role": req.role}


@router.delete("/users/{user_id}")
async def delete_user(
    user_id: int,
    current_user: models.user.User = Depends(security.require_super_user),
    session: Session = Depends(get_session)
):
    """Super User only: Delete a user belonging to this tenant."""
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")
    user = session.get(models.user.User, user_id)
    if not user or user.super_user_id != current_user.super_user_id:
        raise HTTPException(status_code=404, detail="User not found")
    session.delete(user)
    session.commit()
    return {"message": "User deleted successfully"}


class RenewKeyRequest(BaseModel):
    username: str
    password: str
    activation_key: str


@router.post("/renew-key")
async def renew_key(req: RenewKeyRequest, session: Session = Depends(get_session)):
    """Renew a user's access by providing a valid new activation key."""
    # Authenticate the user
    user = session.exec(select(models.user.User).where(models.user.User.username == req.username)).first()
    if not user or not security.verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid username or password")

    # Validate the new activation key
    invite = session.exec(
        select(models.user.Invitation).where(models.user.Invitation.activation_key == req.activation_key)
    ).first()
    if not invite or invite.is_used:
        raise HTTPException(status_code=400, detail="Invalid or already used activation key")
    if invite.expires_at and datetime.utcnow() > invite.expires_at:
        raise HTTPException(status_code=400, detail="This activation key itself has expired")

    # Update user's key expiry based on validity_minutes
    if invite.validity_minutes:
        user.key_expires_at = datetime.utcnow() + timedelta(minutes=invite.validity_minutes)
    else:
        user.key_expires_at = None

    # Mark invite as used
    invite.is_used = True
    invite.used_at = datetime.utcnow()

    session.add(user)
    session.add(invite)
    session.commit()

    # Issue a new token
    access_token = security.create_access_token(
        data={"sub": user.username, "role": user.role},
        expires_delta=timedelta(minutes=security.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user.role,
        "message": "Access renewed successfully"
    }

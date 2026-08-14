from typing import Optional
from sqlmodel import SQLModel, Field
from datetime import datetime
import enum

class UserRole(str, enum.Enum):
    SUPER_USER = "super_user"
    ADMIN = "admin"
    ACCOUNT = "account"

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    username: str = Field(unique=True, index=True)
    password_hash: str
    role: UserRole = Field(default=UserRole.ACCOUNT)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = Field(default=True)
    # Key-based expiry: when set, user access is blocked after this time
    key_expires_at: Optional[datetime] = Field(default=None)
    super_user_id: Optional[int] = Field(default=None, foreign_key="user.id")

class Invitation(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    activation_key: str = Field(unique=True, index=True)
    role: UserRole = Field(default=UserRole.SUPER_USER)
    created_by: Optional[int] = Field(default=None, foreign_key="user.id")
    is_used: bool = Field(default=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    expires_at: Optional[datetime] = Field(default=None) # When the key itself expires (optional)
    validity_minutes: Optional[int] = Field(default=None) # How long access lasts after registration
    used_at: Optional[datetime] = None

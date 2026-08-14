"""Client model."""
from typing import Optional
from sqlmodel import SQLModel, Field


class Client(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(index=True)
    company: str = Field(default="")
    email: str = Field(default="")
    phone: str = Field(default="")
    address: str = Field(default="")
    contact_person: str = Field(default="")
    city: str = Field(default="")
    state_name: str = Field(default="")
    state_code: str = Field(default="")
    gst_no: str = Field(default="")
    super_user_id: Optional[int] = Field(default=None, foreign_key="user.id")


class ClientCreate(SQLModel):
    name: str
    company: str = ""
    email: str = ""
    phone: str = ""
    address: str = ""
    contact_person: str = ""
    city: str = ""
    state_name: str = ""
    state_code: str = ""
    gst_no: str = ""


class ClientUpdate(SQLModel):
    name: Optional[str] = None
    company: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    contact_person: Optional[str] = None
    city: Optional[str] = None
    state_name: Optional[str] = None
    state_code: Optional[str] = None
    gst_no: Optional[str] = None

"""Product model — master catalog of items/services with Scope of Work and Unit."""
from typing import Optional
from sqlmodel import SQLModel, Field


class Product(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    sku: str = Field(default="", index=True)
    name: str = Field(index=True)
    scope_of_work: str = Field(default="")
    default_description: str = Field(default="")
    unit: str = Field(default="Nos")
    default_unit_price: float = Field(default=0)
    tax_category: str = Field(default="18% GST")
    super_user_id: Optional[int] = Field(default=None, foreign_key="user.id")


class ProductCreate(SQLModel):
    sku: str = ""
    name: str
    scope_of_work: str = ""
    default_description: str = ""
    unit: str = "Nos"
    default_unit_price: float = 0
    tax_category: str = "18% GST"


class ProductUpdate(SQLModel):
    sku: Optional[str] = None
    name: Optional[str] = None
    scope_of_work: Optional[str] = None
    default_description: Optional[str] = None
    unit: Optional[str] = None
    default_unit_price: Optional[float] = None
    tax_category: Optional[str] = None

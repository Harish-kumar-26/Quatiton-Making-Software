"""
Quotation and QuoteItem models — aligned to DB schema.
Using flat models without SQLModel Relationship to ensure Pydantic v2 compatibility.
"""

from typing import Optional, List
from sqlmodel import SQLModel, Field


class QuoteItem(SQLModel, table=True):
    """A single line item in the BOQ (Bill of Quantities) table."""
    id: Optional[int] = Field(default=None, primary_key=True)
    quotation_id: int = Field(index=True)
    s_no: int = Field(default=1)
    particulars: str = Field(default="")
    description: str = Field(default="")   # legacy column kept for DB compat
    qty: float = Field(default=0)
    unit_price: float = Field(default=0)
    total_price: float = Field(default=0)
    scope_of_work: str = Field(default="")
    unit: str = Field(default="Nos")


class Quotation(SQLModel, table=True):
    """The full quotation document."""
    id: Optional[int] = Field(default=None, primary_key=True)
    ref_no: str = Field(unique=True, index=True)
    quote_date: str = Field(default="")         # stored as ISO string
    valid_until: Optional[str] = Field(default=None)
    status: str = Field(default="DRAFT")        # DRAFT, PENDING_REVIEW, APPROVED

    client_id: Optional[int] = Field(default=None)
    client_name: str = Field(default="")
    client_address: str = Field(default="")
    client_contact_person: Optional[str] = Field(default="")
    client_city: Optional[str] = Field(default="")
    client_state_name: Optional[str] = Field(default="")
    client_state_code: Optional[str] = Field(default="")
    client_gst_no: Optional[str] = Field(default="")

    subject: str = Field(default="")
    salutation: str = Field(default="Dear Sir/Madam")
    introduction: str = Field(default="")
    scope_of_work: str = Field(default="")       # legacy top-level scope
    custom_scope_of_work: Optional[str] = Field(default="")

    subtotal: float = Field(default=0)
    gst_rate: float = Field(default=18.0)
    gst_amount: float = Field(default=0)
    gross_total: float = Field(default=0)
    
    # Split GST columns
    tax_type: str = Field(default="IGST")  # CGST_SGST vs IGST
    cgst_amount: float = Field(default=0.0)
    sgst_amount: float = Field(default=0.0)
    igst_amount: float = Field(default=0.0)
    amount_in_words: str = Field(default="")

    terms_conditions: str = Field(default="")
    status: str = Field(default="DRAFT")
    created_at: str = Field(default="")
    updated_at: Optional[str] = Field(default=None)
    super_user_id: Optional[int] = Field(default=None, foreign_key="user.id")


# ── Pydantic Schemas ─────────────────────────────────────────────

class QuoteItemCreate(SQLModel):
    s_no: int = 1
    particulars: str = ""
    description: str = ""
    scope_of_work: str = ""
    unit: str = "Nos"
    qty: float = 0
    unit_price: float = 0


class QuotationCreate(SQLModel):
    ref_no: Optional[str] = None
    client_id: Optional[int] = None
    client_name: str = ""
    client_address: str = ""
    client_contact_person: str = ""
    client_city: str = ""
    client_state_name: str = ""
    client_state_code: str = ""
    client_gst_no: str = ""
    subject: str = ""
    salutation: str = "Dear Sir/Madam"
    introduction: str = ""
    scope_of_work: str = ""
    custom_scope_of_work: str = ""
    gst_rate: float = 18.0
    terms_conditions: str = ""
    valid_until: Optional[str] = None
    status: Optional[str] = "DRAFT"
    items: List[QuoteItemCreate] = []


class QuotationUpdate(SQLModel):
    ref_no: Optional[str] = None
    client_id: Optional[int] = None
    client_name: Optional[str] = None
    client_address: Optional[str] = None
    client_contact_person: Optional[str] = None
    client_city: Optional[str] = None
    client_state_name: Optional[str] = None
    client_state_code: Optional[str] = None
    client_gst_no: Optional[str] = None
    subject: Optional[str] = None
    salutation: Optional[str] = None
    introduction: Optional[str] = None
    scope_of_work: Optional[str] = None
    custom_scope_of_work: Optional[str] = None
    gst_rate: Optional[float] = None
    terms_conditions: Optional[str] = None
    valid_until: Optional[str] = None
    status: Optional[str] = None
    items: Optional[List[QuoteItemCreate]] = None

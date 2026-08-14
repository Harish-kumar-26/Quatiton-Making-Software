"""Company settings model — aligned to DB schema."""
from typing import Optional
from sqlmodel import SQLModel, Field


class Company(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(default="My Company")
    email: str = Field(default="")
    mobile: str = Field(default="")
    mobile2: str = Field(default="")
    gst_no: str = Field(default="")
    address: str = Field(default="")
    city: str = Field(default="")
    state_name: str = Field(default="")
    state_code: str = Field(default="")
    pan_no: str = Field(default="")
    contact_person: str = Field(default="")
    logo_path: Optional[str] = Field(default=None)
    default_terms: str = Field(
        default="1. Validity: This quotation is valid for {validity_days} days from the date of issue.\n"
                "2. Payment Terms: 50% advance along with purchase order, and remaining 50% upon successful delivery/installation.\n"
                "3. Delivery: Goods/services will be delivered within 7-10 working days after receipt of purchase order and advance payment.\n"
                "4. Warranty: 12 months standard manufacturer warranty applies to hardware products, excluding physical or water damage.\n"
                "5. Taxes: GST is extra as applicable and indicated in the table."
    )
    default_salutation: str = Field(default="Dear Sir/Madam,")
    quote_prefix: str = Field(default="QT")
    quote_start_number: int = Field(default=1)
    quote_digit_count: int = Field(default=3)
    quote_include_year: bool = Field(default=True)
    quote_numbering_type: str = Field(default="Automatic")
    quote_renumber_frequency: str = Field(default="Never")
    quote_embed_year: str = Field(default="no")
    quote_year_separator: str = Field(default="-")
    quote_year_position: str = Field(default="prefix")
    quote_suffix: str = Field(default="")
    quote_fix_length: bool = Field(default=False)
    quote_padding_char: str = Field(default="0")
    subjects_list: Optional[str] = Field(
        default="Supply & Installation of IP CCTV Surveillance System,"
                "Annual Maintenance Contract (AMC),"
                "Supply of IT Hardware"
    )
    super_user_id: Optional[int] = Field(default=None, foreign_key="user.id")


class CompanyUpdate(SQLModel):
    name: Optional[str] = None
    email: Optional[str] = None
    mobile: Optional[str] = None
    mobile2: Optional[str] = None
    gst_no: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state_name: Optional[str] = None
    state_code: Optional[str] = None
    pan_no: Optional[str] = None
    contact_person: Optional[str] = None
    logo_path: Optional[str] = None
    default_terms: Optional[str] = None
    default_salutation: Optional[str] = None
    quote_prefix: Optional[str] = None
    quote_start_number: Optional[int] = None
    quote_digit_count: Optional[int] = None
    quote_include_year: Optional[bool] = None
    quote_numbering_type: Optional[str] = None
    quote_renumber_frequency: Optional[str] = None
    quote_embed_year: Optional[str] = None
    quote_year_separator: Optional[str] = None
    quote_year_position: Optional[str] = None
    quote_suffix: Optional[str] = None
    quote_fix_length: Optional[bool] = None
    quote_padding_char: Optional[str] = None
    subjects_list: Optional[str] = None

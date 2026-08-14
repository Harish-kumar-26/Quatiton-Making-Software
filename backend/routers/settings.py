"""Company settings endpoints."""

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlmodel import Session, select
import shutil
from pathlib import Path

from database import get_session
from models.company import Company, CompanyUpdate
import security
import models.user

router = APIRouter(prefix="/api/settings", tags=["Settings"])

UPLOAD_DIR = Path(__file__).parent.parent / "uploads"
TEMPLATE_DIR = Path(__file__).parent.parent / "templates"


@router.get("")
def get_settings(
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    """Get company settings. Creates default if none exists."""
    company = session.exec(select(Company).where(Company.super_user_id == current_user.super_user_id)).first()
    if not company:
        company = Company(super_user_id=current_user.super_user_id)
        session.add(company)
        session.commit()
        session.refresh(company)
    else:
        # Seed default values if currently empty to provide a great out-of-the-box experience
        updated = False
        if not company.default_terms or company.default_terms.strip() == "":
            company.default_terms = (
                "1. Validity: This quotation is valid for {validity_days} days from the date of issue.\n"
                "2. Payment Terms: 50% advance along with purchase order, and remaining 50% upon successful delivery/installation.\n"
                "3. Delivery: Goods/services will be delivered within 7-10 working days after receipt of purchase order and advance payment.\n"
                "4. Warranty: 12 months standard manufacturer warranty applies to hardware products, excluding physical or water damage.\n"
                "5. Taxes: GST is extra as applicable and indicated in the table."
            )
            updated = True
        if not company.default_salutation or company.default_salutation.strip() == "":
            company.default_salutation = "Dear Sir/Madam,"
            updated = True
        if not company.subjects_list or company.subjects_list.strip() == "":
            company.subjects_list = (
                "Supply & Installation of IP CCTV Surveillance System,"
                "Annual Maintenance Contract (AMC),"
                "Supply of IT Hardware"
            )
            updated = True
        if updated:
            session.add(company)
            session.commit()
            session.refresh(company)
    return company


@router.put("")
def update_settings(
    data: CompanyUpdate,
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    """Update company settings."""
    company = session.exec(select(Company).where(Company.super_user_id == current_user.super_user_id)).first()
    if not company:
        company = Company(super_user_id=current_user.super_user_id)
        session.add(company)
        session.commit()
        session.refresh(company)

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(company, key, value)
    session.add(company)
    session.commit()
    session.refresh(company)
    return company


@router.post("/logo")
async def upload_logo(
    file: UploadFile = File(...),
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    """Upload a company logo image."""
    tenant_upload_dir = UPLOAD_DIR / str(current_user.super_user_id)
    tenant_upload_dir.mkdir(parents=True, exist_ok=True)
    file_path = tenant_upload_dir / f"logo_{file.filename}"

    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    company = session.exec(select(Company).where(Company.super_user_id == current_user.super_user_id)).first()
    if not company:
        company = Company(super_user_id=current_user.super_user_id)
    company.logo_path = str(file_path)
    session.add(company)
    session.commit()

    return {"ok": True, "path": str(file_path)}


@router.post("/template")
async def upload_template(
    file: UploadFile = File(...),
    current_user: models.user.User = Depends(security.get_current_user)
):
    """Upload a custom .docx template to replace the default."""
    if not file.filename.endswith(".docx"):
        raise HTTPException(status_code=400, detail="Only .docx files are allowed")

    tenant_template_dir = TEMPLATE_DIR / str(current_user.super_user_id)
    tenant_template_dir.mkdir(parents=True, exist_ok=True)
    dest = tenant_template_dir / "base_template.docx"

    # Backup existing template
    if dest.exists():
        backup = tenant_template_dir / "base_template_backup.docx"
        shutil.copy(dest, backup)

    with open(dest, "wb") as f:
        content = await file.read()
        f.write(content)

    return {"ok": True, "message": "Template uploaded successfully"}

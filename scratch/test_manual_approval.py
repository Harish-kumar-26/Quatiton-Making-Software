import os
import sys
from pathlib import Path

# Explicitly set the database URL to point to the active backend/quotepro.db file
backend_dir = Path(__file__).parent.parent / "backend"
os.environ["DATABASE_URL"] = f"sqlite:///{backend_dir.resolve()}/quotepro.db"

sys.path.append(str(backend_dir))

from database import get_session
from models.user import User, UserRole
from models.quotation import QuotationCreate, Quotation
from routers.quotes import create_quote
from sqlmodel import select

def test_manual_approval():
    print("Testing manual approval enforcement...")
    session = next(get_session())
    
    # Mock a Super User
    current_user = User(
        id=2, 
        username="JOGI", 
        role=UserRole.SUPER_USER, 
        super_user_id=2
    )
    
    # Mock a create payload with status "PENDING_REVIEW"
    data = QuotationCreate(
        ref_no="JC/QC/TEST-MANUAL",
        client_name="TEST MANUAL",
        client_address="TEST ADDRESS",
        status="PENDING_REVIEW",
        items=[]
    )
    
    # Delete test quote if exists
    existing = session.exec(select(Quotation).where(Quotation.ref_no == "JC/QC/TEST-MANUAL")).first()
    if existing:
        session.delete(existing)
        session.commit()
        
    print("Creating test quote as SUPER_USER...")
    res = create_quote(data, current_user=current_user, session=session)
    
    # Fetch from database
    quote = session.get(Quotation, res["id"])
    print(f"Created Quote ID: {quote.id} | Ref: {quote.ref_no} | Status: {repr(quote.status)}")
    
    assert quote.status == "PENDING_REVIEW", f"Expected PENDING_REVIEW, but got: {quote.status}"
    
    # Clean up test quote
    session.delete(quote)
    session.commit()
    print("SUCCESS! Manual approval enforcement is 100% verified!")

if __name__ == "__main__":
    test_manual_approval()

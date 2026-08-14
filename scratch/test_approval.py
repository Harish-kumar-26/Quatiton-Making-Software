"""
Verification Script for Quotation Status and Approval Flow
"""
import sys
from pathlib import Path

# Add backend directory to python path
backend_dir = Path(__file__).parent.parent / "backend"
sys.path.append(str(backend_dir))

import models.user
import models.quotation
from routers.quotes import update_status
from sqlmodel import Session, create_engine, SQLModel
from unittest.mock import MagicMock

def test_status_normalization():
    print("Testing status normalization...")
    
    # Mock database session and quotation
    mock_session = MagicMock()
    mock_quote = models.quotation.Quotation(ref_no="QT-TEST-001", status="DRAFT", super_user_id=1)
    
    mock_session.get.return_value = mock_quote
    mock_user = models.user.User(id=1, username="test_super", role=models.user.UserRole.SUPER_USER, super_user_id=1)
    
    # We can trigger the endpoint manually using the mocked session
    from routers import quotes
    
    # Override Depends behavior by directly invoking the function
    res = quotes.update_status(
        quote_id=1,
        status="approved",  # frontend sends APPROVED or APPROVED/DECLINED
        current_user=mock_user,
        session=mock_session
    )
    
    print("Result:", res)
    assert res["status"] == "APPROVED"
    assert mock_quote.status == "APPROVED"
    print("Status normalization test PASSED! ✅")

if __name__ == "__main__":
    test_status_normalization()

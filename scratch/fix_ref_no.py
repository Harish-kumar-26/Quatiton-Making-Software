import os
import sys
from pathlib import Path

# Explicitly set the database URL to point to the active backend/quotepro.db file
backend_dir = Path(__file__).parent.parent / "backend"
os.environ["DATABASE_URL"] = f"sqlite:///{backend_dir.resolve()}/quotepro.db"

sys.path.append(str(backend_dir))

from database import get_session
from models.quotation import Quotation
from sqlmodel import select

def fix_ref_no():
    print("Running reference number correction...")
    session = next(get_session())
    
    # Update Quotation ID 2
    quote = session.get(Quotation, 2)
    if quote:
        print(f"Current Quotation ID 2 ref_no: {repr(quote.ref_no)}")
        if quote.ref_no == "JC/QC/-2026-001":
            quote.ref_no = "JC/QC/2026-001"
            session.add(quote)
            session.commit()
            print("Successfully updated ref_no to 'JC/QC/2026-001'!")
        else:
            print("Quotation ref_no is not the target value 'JC/QC/-2026-001'")
    else:
        print("Quotation ID 2 not found!")

if __name__ == "__main__":
    fix_ref_no()

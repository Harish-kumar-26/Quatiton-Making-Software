import os
import sys
from pathlib import Path

# Explicitly set the database URL to point to the active backend/quotepro.db file
backend_dir = Path(__file__).parent.parent / "backend"
os.environ["DATABASE_URL"] = f"sqlite:///{backend_dir.resolve()}/quotepro.db"

sys.path.append(str(backend_dir))

from database import get_session
from models.quotation import Quotation
from models.user import User
from sqlmodel import select

def fix_db():
    print("Running database fix...")
    session = next(get_session())
    
    # 1. Fix user JOGI1 (ID 3)
    user_jogi1 = session.get(User, 3)
    if user_jogi1:
        print(f"Current JOGI1: id={user_jogi1.id}, username={user_jogi1.username}, super_user_id={user_jogi1.super_user_id}")
        user_jogi1.super_user_id = 2
        session.add(user_jogi1)
        print("Updated JOGI1 super_user_id to 2")
    else:
        print("User JOGI1 (ID 3) not found!")

    # 2. Fix Quotation ID 2
    quote_2 = session.get(Quotation, 2)
    if quote_2:
        print(f"Current Quote 2: id={quote_2.id}, ref_no={quote_2.ref_no}, super_user_id={quote_2.super_user_id}")
        quote_2.super_user_id = 2
        session.add(quote_2)
        print("Updated Quotation ID 2 super_user_id to 2")
    else:
        print("Quotation ID 2 not found!")
        
    session.commit()
    print("Database updates committed successfully!")

if __name__ == "__main__":
    fix_db()

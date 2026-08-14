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

def check_quotes():
    print("Checking database quotations...")
    session = next(get_session())
    quotes = session.exec(select(Quotation)).all()
    print(f"Total quotations in DB: {len(quotes)}")
    for q in quotes:
        print(f"ID: {q.id} | Ref: {q.ref_no} | Status: {repr(q.status)} | Creator Tenant ID (super_user_id): {q.super_user_id} | Client: {q.client_name}")
    
    print("\nChecking database users...")
    users = session.exec(select(User)).all()
    for u in users:
        print(f"User ID: {u.id} | Username: {u.username} | Role: {u.role} | Owner Tenant ID (super_user_id): {u.super_user_id}")

if __name__ == "__main__":
    check_quotes()

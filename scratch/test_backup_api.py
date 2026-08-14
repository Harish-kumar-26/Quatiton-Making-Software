import os
import sys
from pathlib import Path

# Explicitly set the database URL to point to the active backend/quotepro.db file
backend_dir = Path(__file__).parent.parent / "backend"
os.environ["DATABASE_URL"] = f"sqlite:///{backend_dir.resolve()}/quotepro.db"

sys.path.append(str(backend_dir))

from database import get_session
from models.user import User, UserRole
from routers.backups import list_backups, create_backup, restore_backup
from sqlmodel import select

def test_backup_directly():
    print("Testing Backup and Recovery Python functions directly...")
    
    session = next(get_session())
    user = session.exec(select(User).where(User.username == "JOGI")).first()
    
    if not user:
        print("Error: Default user JOGI not found in database to execute test")
        return
    
    # 1. Test Create Backup
    print("Testing create_backup() ...")
    res_create = create_backup(current_user=user)
    print(f"Response: {res_create}")
    assert res_create["ok"] is True
    filename = res_create["filename"]
    
    # 2. Test List Backups
    print("Testing list_backups() ...")
    backups = list_backups(current_user=user)
    print(f"Found {len(backups)} backups")
    assert any(b["filename"] == filename for b in backups)
    
    # 3. Test Restore Backup
    print(f"Testing restore_backup({filename}) ...")
    res_restore = restore_backup(filename=filename, current_user=user)
    print(f"Response: {res_restore}")
    assert res_restore["ok"] is True
    
    # Clean up the created backup file physically to keep system clean
    db_file = backend_dir / "quotepro.db"
    backup_file = db_file.parent / "backups" / filename
    if backup_file.exists():
        backup_file.unlink()
        print(f"Cleaned up test backup file: {backup_file}")
        
    print("\nSUCCESS! Direct Python Backup & Restore functions passed verification perfectly!")

if __name__ == "__main__":
    test_backup_directly()

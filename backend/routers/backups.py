"""Database backup and recovery endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
import os
import shutil
from pathlib import Path
from datetime import datetime

from database import get_session, DATABASE_URL, engine
import security
import models.user
from models.user import UserRole

router = APIRouter(prefix="/api/backups", tags=["Backups"])

def get_db_file_path() -> Path:
    """Helper to resolve the SQLite db file path."""
    if not DATABASE_URL.startswith("sqlite:///"):
        raise HTTPException(400, "Database is not SQLite. Online backups are disabled.")
    
    db_path_str = DATABASE_URL.replace("sqlite:///", "")
    backend_dir = Path(__file__).parent.parent.resolve()
    db_file = Path(db_path_str)
    if not db_file.is_absolute():
        db_file = (backend_dir / db_file).resolve()
    return db_file

@router.get("")
def list_backups(
    current_user: models.user.User = Depends(security.get_current_user)
):
    """List all available database backup files."""
    if current_user.role not in [UserRole.SUPER_USER, UserRole.ADMIN]:
        raise HTTPException(403, "Access denied. Only Admins can view backups.")
    
    try:
        db_file = get_db_file_path()
        backups_dir = db_file.parent / "backups"
        if not backups_dir.exists():
            return []
        
        backups = []
        for f in backups_dir.glob("*.db"):
            if f.is_file() and f.name != "quotepro_backup_latest.db":
                stat = f.stat()
                mtime = stat.st_mtime
                friendly_time = datetime.fromtimestamp(mtime).strftime("%Y-%m-%d %H:%M:%S")
                backups.append({
                    "filename": f.name,
                    "size_bytes": stat.st_size,
                    "created_at": friendly_time,
                    "timestamp": mtime
                })
        
        # Sort newest first
        backups.sort(key=lambda x: x["timestamp"], reverse=True)
        return backups
    except Exception as e:
        raise HTTPException(500, f"Failed to list backups: {e}")

@router.post("/create")
def create_backup(
    current_user: models.user.User = Depends(security.get_current_user)
):
    """Manually trigger a database backup."""
    if current_user.role not in [UserRole.SUPER_USER, UserRole.ADMIN]:
        raise HTTPException(403, "Access denied. Only Admins can create backups.")
    
    try:
        db_file = get_db_file_path()
        if not db_file.exists():
            raise HTTPException(404, "Active database file not found")
        
        backups_dir = db_file.parent / "backups"
        backups_dir.mkdir(exist_ok=True)
        
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        backup_filename = f"{db_file.stem}_backup_{timestamp}{db_file.suffix}"
        backup_file = backups_dir / backup_filename
        
        shutil.copy2(db_file, backup_file)
        
        # Also copy to latest
        latest_backup = backups_dir / f"{db_file.stem}_backup_latest{db_file.suffix}"
        shutil.copy2(db_file, latest_backup)
        
        # Enforce keeping last 20 backups
        existing_backups = sorted(
            [f for f in backups_dir.glob(f"{db_file.stem}_backup_*.*") if "latest" not in f.name],
            key=os.path.getmtime
        )
        while len(existing_backups) > 20:
            try:
                oldest = existing_backups.pop(0)
                oldest.unlink()
            except Exception:
                pass
                
        return {
            "ok": True,
            "message": "Backup created successfully",
            "filename": backup_filename
        }
    except Exception as e:
        raise HTTPException(500, f"Failed to create backup: {e}")

@router.post("/restore/{filename}")
def restore_backup(
    filename: str,
    current_user: models.user.User = Depends(security.get_current_user)
):
    """Restore the database from a specified backup file."""
    if current_user.role not in [UserRole.SUPER_USER, UserRole.ADMIN]:
        raise HTTPException(403, "Access denied. Only Admins can restore backups.")
    
    try:
        db_file = get_db_file_path()
        backups_dir = db_file.parent / "backups"
        backup_file = (backups_dir / filename).resolve()
        
        # Security check: ensure path traversal is prevented
        if not backup_file.exists() or backup_file.parent != backups_dir:
            raise HTTPException(404, "Backup file not found or invalid path")
        
        # Dispose the SQLAlchemy engine connections to release any SQLite locks
        engine.dispose()
        
        # Perform copy over active database
        shutil.copy2(backup_file, db_file)
        
        return {
            "ok": True,
            "message": f"Database successfully restored from: {filename}"
        }
    except Exception as e:
        raise HTTPException(500, f"Failed to restore database: {e}")

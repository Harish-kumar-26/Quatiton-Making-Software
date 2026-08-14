"""
QuotePro — Professional Quotation Management API
FastAPI backend entry point.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from database import create_db_and_tables
from routers import clients, products, quotes, settings
from routers.template import router as template_router

app = FastAPI(
    title="Vedavakya API",
    description="Professional Quotation Management System",
    version="1.0.0",
)

# ── CORS: Allow React dev server ────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Register API Routers ────────────────────────────────────────────
from routers import auth, backups
app.include_router(auth.router)
app.include_router(backups.router)
app.include_router(clients.router)
app.include_router(products.router)
app.include_router(quotes.router)
app.include_router(settings.router)
app.include_router(template_router)



# ── Serve uploaded files (logos, etc.) ───────────────────────────────
uploads_dir = Path(__file__).parent / "uploads"
uploads_dir.mkdir(exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(uploads_dir)), name="uploads")

# ── Ensure templates dir exists ──────────────────────────────────────
templates_dir = Path(__file__).parent / "templates"
templates_dir.mkdir(exist_ok=True)


@app.on_event("startup")
def on_startup():
    """Create database tables on first run."""
    create_db_and_tables()


@app.on_event("shutdown")
def on_shutdown():
    """Automatic database backup on server shutdown."""
    import shutil
    import os
    from pathlib import Path
    from datetime import datetime
    from database import DATABASE_URL
    
    print("FastAPI is shutting down... Triggering automatic database backup...")
    try:
        # Resolve the SQLite database file path
        if DATABASE_URL.startswith("sqlite:///"):
            db_path_str = DATABASE_URL.replace("sqlite:///", "")
            
            # Resolve relative to backend dir (where main.py resides)
            backend_dir = Path(__file__).parent.resolve()
            db_file = Path(db_path_str)
            if not db_file.is_absolute():
                db_file = (backend_dir / db_file).resolve()
            
            if db_file.exists():
                backups_dir = db_file.parent / "backups"
                backups_dir.mkdir(exist_ok=True)
                
                # Format: quotepro_backup_YYYYMMDD_HHMMSS.db
                timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
                backup_filename = f"{db_file.stem}_backup_{timestamp}{db_file.suffix}"
                backup_file = backups_dir / backup_filename
                
                shutil.copy2(db_file, backup_file)
                print(f"[Backup Success] Database backup created: {backup_file}")
                
                # Update 'latest' backup file as well
                latest_backup = backups_dir / f"{db_file.stem}_backup_latest{db_file.suffix}"
                shutil.copy2(db_file, latest_backup)
                print(f"[Backup Success] Latest backup updated: {latest_backup}")
                
                # Maintain last 20 backups to conserve disk space
                existing_backups = sorted(
                    [f for f in backups_dir.glob(f"{db_file.stem}_backup_*.*") if "latest" not in f.name],
                    key=os.path.getmtime
                )
                while len(existing_backups) > 20:
                    try:
                        oldest = existing_backups.pop(0)
                        oldest.unlink()
                        print(f"[Backup Cleanup] Removed oldest backup: {oldest}")
                    except Exception as clean_err:
                        print(f"[Backup Warning] Failed to delete old backup {oldest}: {clean_err}")
            else:
                print(f"[Backup Error] Database file not found at {db_file}")
        else:
            print(f"[Backup Info] Database is not SQLite ({DATABASE_URL}). File backup skipped.")
    except Exception as err:
        print(f"[Backup Error] Failed to create database backup: {err}")


@app.get("/")
def root():
    return {
        "app": "Vedavakya",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }

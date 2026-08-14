"""
Database configuration and session management.
Uses SQLite for development, easily swappable to PostgreSQL for production.
"""

import os
from sqlmodel import SQLModel, create_engine, Session

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./quotepro.db")

engine = create_engine(
    DATABASE_URL,
    echo=False,
    connect_args={"check_same_thread": False}  # Required for SQLite
)


import models.client
import models.company
import models.product
import models.quotation
import models.quote_template
import models.user

def create_db_and_tables():
    """Create all database tables on startup and seed a default super_user if none exists."""
    SQLModel.metadata.create_all(engine)
    
    pass


def get_session():
    """Dependency injection for FastAPI routes."""
    with Session(engine) as session:
        yield session
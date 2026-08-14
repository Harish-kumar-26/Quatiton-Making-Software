"""Client CRUD endpoints."""

from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from database import get_session
from models.client import Client, ClientCreate, ClientUpdate
import security
import models.user

router = APIRouter(prefix="/api/clients", tags=["Clients"])


@router.get("", response_model=List[Client])
def list_clients(
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    """Get all clients."""
    return session.exec(
        select(Client)
        .where(Client.super_user_id == current_user.super_user_id)
        .order_by(Client.name)
    ).all()


@router.get("/{client_id}", response_model=Client)
def get_client(
    client_id: int,
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    """Get a single client by ID."""
    client = session.get(Client, client_id)
    if not client or client.super_user_id != current_user.super_user_id:
        raise HTTPException(status_code=404, detail="Client not found")
    return client


@router.post("", response_model=Client, status_code=201)
def create_client(
    data: ClientCreate,
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    """Create a new client."""
    client = Client(**data.model_dump(), super_user_id=current_user.super_user_id)
    session.add(client)
    session.commit()
    session.refresh(client)
    return client


@router.put("/{client_id}", response_model=Client)
def update_client(
    client_id: int,
    data: ClientUpdate,
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    """Update an existing client."""
    client = session.get(Client, client_id)
    if not client or client.super_user_id != current_user.super_user_id:
        raise HTTPException(status_code=404, detail="Client not found")
    
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(client, key, value)
    
    session.add(client)
    session.commit()
    session.refresh(client)
    return client


@router.delete("/{client_id}")
def delete_client(
    client_id: int,
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    """Delete a client."""
    client = session.get(Client, client_id)
    if not client or client.super_user_id != current_user.super_user_id:
        raise HTTPException(status_code=404, detail="Client not found")
    
    session.delete(client)
    session.commit()
    return {"ok": True}


@router.post("/bulk", response_model=List[Client], status_code=201)
def bulk_create_clients(
    data: List[ClientCreate],
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    """Bulk create clients scoped to the current tenant."""
    created_clients = []
    for item in data:
        client = Client(**item.model_dump(), super_user_id=current_user.super_user_id)
        session.add(client)
        created_clients.append(client)
    
    session.commit()
    for client in created_clients:
        session.refresh(client)
        
    return created_clients


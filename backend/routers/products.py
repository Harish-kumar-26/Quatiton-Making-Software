"""Product catalog CRUD endpoints."""
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from database import get_session
from models.product import Product, ProductCreate, ProductUpdate
import security
import models.user

router = APIRouter(prefix="/api/products", tags=["Products"])


@router.get("", response_model=List[Product])
def list_products(
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    return session.exec(
        select(Product)
        .where(Product.super_user_id == current_user.super_user_id)
        .order_by(Product.name)
    ).all()


@router.get("/{product_id}", response_model=Product)
def get_product(
    product_id: int,
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    product = session.get(Product, product_id)
    if not product or product.super_user_id != current_user.super_user_id:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@router.post("", response_model=Product, status_code=201)
def create_product(
    data: ProductCreate,
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    product = Product(**data.model_dump(), super_user_id=current_user.super_user_id)
    session.add(product)
    session.commit()
    session.refresh(product)
    return product


@router.put("/{product_id}", response_model=Product)
def update_product(
    product_id: int,
    data: ProductUpdate,
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    product = session.get(Product, product_id)
    if not product or product.super_user_id != current_user.super_user_id:
        raise HTTPException(status_code=404, detail="Product not found")
    
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(product, key, value)
    
    session.add(product)
    session.commit()
    session.refresh(product)
    return product


@router.delete("/{product_id}")
def delete_product(
    product_id: int,
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    product = session.get(Product, product_id)
    if not product or product.super_user_id != current_user.super_user_id:
        raise HTTPException(status_code=404, detail="Product not found")
    
    session.delete(product)
    session.commit()
    return {"ok": True}


@router.post("/bulk", response_model=List[Product], status_code=201)
def bulk_create_products(
    data: List[ProductCreate],
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    """Bulk create products scoped to the current tenant."""
    created_products = []
    for item in data:
        product = Product(**item.model_dump(), super_user_id=current_user.super_user_id)
        session.add(product)
        created_products.append(product)
    
    session.commit()
    for product in created_products:
        session.refresh(product)
        
    return created_products


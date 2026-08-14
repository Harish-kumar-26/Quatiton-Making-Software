"""Quote template settings endpoints — controls PDF layout/theme."""

from fastapi import APIRouter, Depends
from sqlmodel import Session, select

from database import get_session
from models.quote_template import QuoteTemplate, QuoteTemplateUpdate
import security
import models.user

router = APIRouter(prefix="/api/template", tags=["Template"])


@router.get("")
def get_template(
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    """Get the active quote template config. Creates defaults if none."""
    tpl = session.exec(select(QuoteTemplate).where(QuoteTemplate.super_user_id == current_user.super_user_id)).first()
    if not tpl:
        tpl = QuoteTemplate(super_user_id=current_user.super_user_id)
        session.add(tpl)
        session.commit()
        session.refresh(tpl)
    return tpl


@router.put("")
def update_template(
    data: QuoteTemplateUpdate,
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    """Update quote template settings."""
    tpl = session.exec(select(QuoteTemplate).where(QuoteTemplate.super_user_id == current_user.super_user_id)).first()
    if not tpl:
        tpl = QuoteTemplate(super_user_id=current_user.super_user_id)
        session.add(tpl)
        session.commit()
        session.refresh(tpl)

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(tpl, key, value)
    session.add(tpl)
    session.commit()
    session.refresh(tpl)
    return tpl

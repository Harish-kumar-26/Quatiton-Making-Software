"""Quotation CRUD endpoints + PDF generation."""
from typing import List
from datetime import datetime, date
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import FileResponse
from sqlmodel import Session, select
import os

from database import get_session
from models.quotation import Quotation, QuoteItem, QuotationCreate, QuotationUpdate
from models.company import Company
from models.quote_template import QuoteTemplate
from services.calculation import calculate_quote_totals, generate_next_ref_no
from services.pdf_engine import generate_pdf
import security
import models.user

router = APIRouter(prefix="/api/quotes", tags=["Quotations"])


@router.get("/next-ref")
def get_next_ref(
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    company = session.exec(select(Company).where(Company.super_user_id == current_user.super_user_id)).first()
    existing = session.exec(select(Quotation.ref_no).where(Quotation.super_user_id == current_user.super_user_id)).all()
    
    prefix = company.quote_prefix if company else "QT"
    ref_no = generate_next_ref_no(
        existing,
        prefix=prefix,
        digit_count=company.quote_digit_count if company else 3,
        include_year=company.quote_include_year if company else True,
        start_number=company.quote_start_number if company else 1,
        numbering_type=company.quote_numbering_type if company else "Automatic",
        renumber_frequency=company.quote_renumber_frequency if company else "Never",
        embed_year=company.quote_embed_year if company else "no",
        year_separator=company.quote_year_separator if company else "-",
        year_position=company.quote_year_position if company else "prefix",
        suffix=company.quote_suffix if company else "",
        fix_length=company.quote_fix_length if company else False,
        padding_char=company.quote_padding_char if company else "0"
    )
    return {"ref_no": ref_no}


@router.get("")
def list_quotes(
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    return session.exec(select(Quotation).where(Quotation.super_user_id == current_user.super_user_id).order_by(Quotation.id.desc())).all()


@router.get("/{quote_id}")
def get_quote(
    quote_id: int,
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    quote = session.get(Quotation, quote_id)
    if not quote or quote.super_user_id != current_user.super_user_id:
        raise HTTPException(404, "Quotation not found")
    items = session.exec(select(QuoteItem).where(QuoteItem.quotation_id == quote_id)).all()
    data = {}
    for k, v in quote.__dict__.items():
        if not k.startswith('_'):
            data[k] = v
    data["items"] = [dict((k, v) for k, v in it.__dict__.items() if not k.startswith('_')) for it in items]
    return data


@router.post("", status_code=201)
def create_quote(
    data: QuotationCreate,
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    company = session.exec(select(Company).where(Company.super_user_id == current_user.super_user_id)).first()
    
    ref_no = data.ref_no
    if not ref_no or ref_no.strip() == "":
        prefix = company.quote_prefix if company else "QT"
        existing = session.exec(select(Quotation.ref_no).where(Quotation.super_user_id == current_user.super_user_id)).all()
        ref_no = generate_next_ref_no(
            existing,
            prefix=prefix,
            digit_count=company.quote_digit_count if company else 3,
            include_year=company.quote_include_year if company else True,
            start_number=company.quote_start_number if company else 1,
            numbering_type=company.quote_numbering_type if company else "Automatic",
            renumber_frequency=company.quote_renumber_frequency if company else "Never",
            embed_year=company.quote_embed_year if company else "no",
            year_separator=company.quote_year_separator if company else "-",
            year_position=company.quote_year_position if company else "prefix",
            suffix=company.quote_suffix if company else "",
            fix_length=company.quote_fix_length if company else False,
            padding_char=company.quote_padding_char if company else "0"
        )

    company_state = company.state_code if company else ""

    items_data = [{"qty": it.qty, "unit_price": it.unit_price} for it in data.items]
    totals = calculate_quote_totals(
        items_data,
        data.gst_rate,
        company_state_code=company_state,
        client_state_code=data.client_state_code
    )

    # Determine quotation status: Respect the input status (always manual approval)
    initial_status = data.status.strip().upper() if data.status else "DRAFT"

    quote = Quotation(
        ref_no=ref_no,
        quote_date=date.today().isoformat(),
        client_id=data.client_id,
        client_name=data.client_name,
        client_address=data.client_address,
        client_contact_person=data.client_contact_person,
        client_city=data.client_city,
        client_state_name=data.client_state_name,
        client_state_code=data.client_state_code,
        client_gst_no=data.client_gst_no,
        subject=data.subject,
        salutation=data.salutation,
        introduction=data.introduction,
        scope_of_work=data.scope_of_work or "",
        custom_scope_of_work=data.custom_scope_of_work or "",
        gst_rate=data.gst_rate,
        subtotal=float(totals["subtotal"]),
        gst_amount=float(totals["gst_amount"]),
        gross_total=float(totals["gross_total"]),
        tax_type=totals["tax_type"],
        cgst_amount=float(totals["cgst_amount"]),
        sgst_amount=float(totals["sgst_amount"]),
        igst_amount=float(totals["igst_amount"]),
        amount_in_words=totals["amount_in_words"],
        terms_conditions=data.terms_conditions or (company.default_terms if company else ""),
        valid_until=data.valid_until,
        status=initial_status,
        created_at=datetime.utcnow().isoformat(),
        super_user_id=current_user.super_user_id
    )
    session.add(quote)
    session.commit()
    session.refresh(quote)

    for i, it in enumerate(data.items):
        item = QuoteItem(
            quotation_id=quote.id,
            s_no=it.s_no,
            particulars=it.particulars,
            description=it.description or "",
            scope_of_work=it.scope_of_work or "",
            unit=it.unit,
            qty=it.qty,
            unit_price=it.unit_price,
            total_price=float(totals["line_totals"][i]),
        )
        session.add(item)
    session.commit()
    return {"id": quote.id, "ref_no": quote.ref_no}


@router.put("/{quote_id}")
def update_quote(
    quote_id: int,
    data: QuotationUpdate,
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    quote = session.get(Quotation, quote_id)
    if not quote or quote.super_user_id != current_user.super_user_id:
        raise HTTPException(404, "Quotation not found")

    update_data = data.model_dump(exclude_unset=True)
    items_list = update_data.pop("items", None)

    for k, v in update_data.items():
        setattr(quote, k, v)


    company = session.exec(select(Company).where(Company.super_user_id == current_user.super_user_id)).first()
    company_state = company.state_code if company else ""
    client_state = quote.client_state_code or ""

    gst_rate = data.gst_rate if data.gst_rate is not None else quote.gst_rate

    if items_list is not None:
        old = session.exec(select(QuoteItem).where(QuoteItem.quotation_id == quote_id)).all()
        for o in old:
            session.delete(o)

        items_data = [{"qty": it["qty"], "unit_price": it["unit_price"]} for it in items_list]
    else:
        existing_items = session.exec(select(QuoteItem).where(QuoteItem.quotation_id == quote_id)).all()
        items_data = [{"qty": it.qty, "unit_price": it.unit_price} for it in existing_items]

    totals = calculate_quote_totals(
        items_data,
        gst_rate,
        company_state_code=company_state,
        client_state_code=client_state
    )
    quote.subtotal = float(totals["subtotal"])
    quote.gst_amount = float(totals["gst_amount"])
    quote.gross_total = float(totals["gross_total"])
    quote.tax_type = totals["tax_type"]
    quote.cgst_amount = float(totals["cgst_amount"])
    quote.sgst_amount = float(totals["sgst_amount"])
    quote.igst_amount = float(totals["igst_amount"])
    quote.amount_in_words = totals["amount_in_words"]

    if items_list is not None:
        for i, it in enumerate(items_list):
            item = QuoteItem(
                quotation_id=quote_id,
                s_no=it["s_no"],
                particulars=it.get("particulars", ""),
                description=it.get("description", ""),
                scope_of_work=it.get("scope_of_work", ""),
                unit=it.get("unit", "Nos"),
                qty=it["qty"],
                unit_price=it["unit_price"],
                total_price=float(totals["line_totals"][i]),
            )
            session.add(item)

    quote.updated_at = datetime.utcnow().isoformat()
    session.add(quote)
    session.commit()
    return {"id": quote.id, "ref_no": quote.ref_no}


@router.patch("/{quote_id}/status")
def update_status(
    quote_id: int,
    status: str = Query(..., description="New status value"),
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session),
):
    status_upper = status.strip().upper()
    valid = {"DRAFT", "PENDING_REVIEW", "APPROVED", "DECLINED", "SENT", "VIEWED", "ACCEPTED"}
    if status_upper not in valid:
        raise HTTPException(400, f"Status must be one of: {', '.join(sorted(valid))}")
    quote = session.get(Quotation, quote_id)
    if not quote or quote.super_user_id != current_user.super_user_id:
        raise HTTPException(404, "Quotation not found")
    quote.status = status_upper
    session.add(quote)
    session.commit()
    return {"ok": True, "status": status_upper}


@router.delete("/{quote_id}")
def delete_quote(
    quote_id: int,
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    quote = session.get(Quotation, quote_id)
    if not quote or quote.super_user_id != current_user.super_user_id:
        raise HTTPException(404, "Quotation not found")
    for it in session.exec(select(QuoteItem).where(QuoteItem.quotation_id == quote_id)).all():
        session.delete(it)
    session.delete(quote)
    session.commit()
    return {"ok": True}


@router.post("/calculate")
def preview_calculate(
    data: QuotationCreate,
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    company = session.exec(select(Company).where(Company.super_user_id == current_user.super_user_id)).first()
    company_state = company.state_code if company else ""
    items_data = [{"qty": it.qty, "unit_price": it.unit_price} for it in data.items]
    totals = calculate_quote_totals(
        items_data,
        data.gst_rate,
        company_state_code=company_state,
        client_state_code=data.client_state_code
    )
    return {
        "subtotal": str(totals["subtotal"]),
        "gst_amount": str(totals["gst_amount"]),
        "gross_total": str(totals["gross_total"]),
    }


def prepare_context(quote, items, company):
    """Build the dictionary context for PDF rendering."""
    # Collect scope lines from per-item scope_of_work
    scope_lines = [it.scope_of_work.strip() for it in items if (it.scope_of_work or "").strip()]
    # If the quotation itself has a curated scope (from the builder's toggle selection), use that instead
    if (quote.scope_of_work or "").strip():
        scope_lines = [s.strip() for s in quote.scope_of_work.split("\n") if s.strip()]

    from decimal import Decimal, ROUND_HALF_UP
    from services.calculation import amount_in_words

    gross_val = Decimal("0.00")
    if quote.gross_total is not None:
        gross_val = Decimal(str(quote.gross_total)).quantize(Decimal("1"), rounding=ROUND_HALF_UP)

    return {
        "company_name":      company.name if company else "",
        "company_email":     company.email if company else "",
        "company_mobile":    company.mobile if company else "",
        "company_mobile2":   company.mobile2 if company else "",
        "company_gst":       company.gst_no if company else "",
        "company_address":   company.address if company else "",
        "company_city":      company.city if company else "",
        "company_state_name":company.state_name if company else "",
        "company_state_code":company.state_code if company else "",
        "company_logo_path": company.logo_path if company and company.logo_path else None,
        "company_contact_person": company.contact_person if company else "",
        "ref_no":            quote.ref_no,
        "date":              quote.quote_date,
        "valid_until":       quote.valid_until or "",
        "client_name":       quote.client_name,
        "client_address":    quote.client_address,
        "client_contact_person": quote.client_contact_person or "",
        "client_city":       quote.client_city or "",
        "client_state_name": quote.client_state_name or "",
        "client_state_code": quote.client_state_code or "",
        "client_gst_no":     quote.client_gst_no or "",
        "subject":           quote.subject,
        "salutation":        quote.salutation,
        "introduction":      quote.introduction,
        "scope_lines":       scope_lines,
        "custom_scope_of_work": quote.custom_scope_of_work or "",
        "boq_items": [
            {
                "s_no":        it.s_no,
                "particulars": it.particulars,
                "unit":        it.unit,
                "qty":         f"{it.qty:g}",
                "unit_price":  f"Rs. {it.unit_price:,.2f}",
                "total_price": f"Rs. {it.total_price:,.2f}",
            }
            for it in items
        ],
        "subtotal":           f"Rs. {quote.subtotal:,.2f}",
        "gst_rate":           f"{quote.gst_rate:g}%",
        "gst_amount":         f"Rs. {quote.gst_amount:,.2f}",
        "gross_total":        f"Rs. {gross_val:,.2f}",
        "tax_type":          quote.tax_type or "IGST",
        "cgst_amount":       f"Rs. {quote.cgst_amount:,.2f}" if getattr(quote, "cgst_amount", None) is not None else "Rs. 0.00",
        "sgst_amount":       f"Rs. {quote.sgst_amount:,.2f}" if getattr(quote, "sgst_amount", None) is not None else "Rs. 0.00",
        "igst_amount":       f"Rs. {quote.igst_amount:,.2f}" if getattr(quote, "igst_amount", None) is not None else "Rs. 0.00",
        "amount_in_words":   amount_in_words(float(gross_val)),
        "terms_conditions":   quote.terms_conditions or "",
    }


@router.get("/{quote_id}/pdf")
def download_pdf(
    quote_id: int,
    open_on_server: bool = Query(False, description="Whether to open the PDF on the server PC"),
    current_user: models.user.User = Depends(security.get_current_user),
    session: Session = Depends(get_session)
):
    """Generate and download a PDF quotation using ReportLab."""
    quote = session.get(Quotation, quote_id)
    if not quote or quote.super_user_id != current_user.super_user_id:
        raise HTTPException(404, "Quotation not found")

    items   = session.exec(select(QuoteItem).where(QuoteItem.quotation_id == quote_id)).all()
    company = session.exec(select(Company).where(Company.super_user_id == current_user.super_user_id)).first()
    tpl     = session.exec(select(QuoteTemplate).where(QuoteTemplate.super_user_id == current_user.super_user_id)).first()

    context  = prepare_context(quote, items, company)
    tpl_dict = tpl.model_dump() if tpl else {}

    # Substitute {validity_days} placeholder in terms with actual value
    validity_days = tpl_dict.get("validity_days", 7) if tpl_dict else 7
    if context.get("terms_conditions"):
        context["terms_conditions"] = context["terms_conditions"].replace(
            "{validity_days}", str(validity_days)
        )

    # Powered By branding — read directly from PDF Template DB (not from frontend params)
    context.update({
        "b_text":  tpl_dict.get("powered_by_text",  "Powered by Vedavakya"),
        "b_color": tpl_dict.get("powered_by_color", "#94a3b8"),
        "b_font":  tpl_dict.get("powered_by_font",  "Helvetica-Bold"),
        "b_size":  tpl_dict.get("powered_by_size",  18),
        "b_align": tpl_dict.get("powered_by_align", "right"),
    })

    try:
        pdf_path = generate_pdf(context, tpl_dict, open_on_server=open_on_server)
        return FileResponse(
            str(pdf_path),
            media_type="application/pdf",
            filename=pdf_path.name,
        )
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(500, f"PDF generation failed: {e}")


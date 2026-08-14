import os
import sys
from pathlib import Path

# Explicitly set the database URL to point to the active backend/quotepro.db file
backend_dir = Path(__file__).parent.parent / "backend"
os.environ["DATABASE_URL"] = f"sqlite:///{backend_dir.resolve()}/quotepro.db"

sys.path.append(str(backend_dir))

from database import get_session
from models.quotation import Quotation, QuoteItem
from models.company import Company
from models.quote_template import QuoteTemplate
from routers.quotes import prepare_context
from services.pdf_engine import generate_pdf
from sqlmodel import select

def test_pdf_export():
    print("Testing PDF Generation & Root Export...")
    session = next(get_session())
    
    # Grab any quotation to generate PDF for
    quote = session.get(Quotation, 2)
    if not quote:
        print("No quotation found to test!")
        return
        
    items = session.exec(select(QuoteItem).where(QuoteItem.quotation_id == quote.id)).all()
    company = session.exec(select(Company).where(Company.super_user_id == quote.super_user_id)).first()
    tpl = session.exec(select(QuoteTemplate).where(QuoteTemplate.super_user_id == quote.super_user_id)).first()

    context = prepare_context(quote, items, company)
    tpl_dict = tpl.model_dump() if tpl else {}

    # Powered By branding
    context.update({
        "b_text":  tpl_dict.get("powered_by_text",  "Powered by Vedavakya"),
        "b_color": tpl_dict.get("powered_by_color", "#94a3b8"),
        "b_font":  tpl_dict.get("powered_by_font",  "Helvetica-Bold"),
        "b_size":  tpl_dict.get("powered_by_size",  18),
        "b_align": tpl_dict.get("powered_by_align", "right"),
    })

    print(f"Generating PDF for Quote Ref: {quote.ref_no} and Client: {quote.client_name}...")
    pdf_path = generate_pdf(context, tpl_dict, open_on_server=False)
    
    print(f"Generated backend PDF at: {pdf_path}")
    assert pdf_path.exists(), "Backend PDF was not generated!"
    
    # Verify the root output path
    root_output_dir = Path(__file__).parent.parent / "output"
    root_pdf_path = root_output_dir / pdf_path.name
    print(f"Checking for root export at: {root_pdf_path}")
    assert root_pdf_path.exists(), "Root exported PDF does not exist!"
    
    print("\nSUCCESS! PDF generation and root output folder copy works perfectly!")

if __name__ == "__main__":
    test_pdf_export()

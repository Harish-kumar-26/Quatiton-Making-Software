import traceback
from database import get_session
from sqlmodel import select
from models.quotation import Quotation, QuoteItem
from models.company import Company
from models.quote_template import QuoteTemplate
from routers.quotes import prepare_context
from services.pdf_engine import generate_pdf

session = next(get_session())
quote = session.exec(select(Quotation).order_by(Quotation.id.desc())).first()

if quote:
    print(f"Quote ID: {quote.id}")
    try:
        items = session.exec(select(QuoteItem).where(QuoteItem.quotation_id == quote.id)).all()
        company = session.exec(select(Company)).first()
        tpl = session.exec(select(QuoteTemplate)).first()
        
        context = prepare_context(quote, items, company)
        tpl_dict = tpl.model_dump() if tpl else {}
        
        pdf_path = generate_pdf(context, tpl_dict)
        print(f"Success: {pdf_path}")
    except Exception as e:
        traceback.print_exc()
else:
    print("No quotes found")


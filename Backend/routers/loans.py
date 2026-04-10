from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from database import get_db, LoanProduct, Bank, LoanType
from schemas import LoanProductResponse, EMICalculation, EMIResponse, LoanFilterParams
from auth_utils import get_current_active_user
from typing import List, Optional
import math
import httpx
from bs4 import BeautifulSoup

router = APIRouter()

# ─── EMI Calculator ─────────────────────────────────────────────────────────────

@router.post("/emi-calculator", response_model=EMIResponse, summary="Calculate EMI")
def calculate_emi(data: EMICalculation):
    P = data.principal
    r = data.annual_rate / (12 * 100)
    n = data.tenure_months
    if r == 0:
        emi = P / n
    else:
        emi = P * r * math.pow(1 + r, n) / (math.pow(1 + r, n) - 1)
    total_payment = emi * n
    total_interest = total_payment - P
    return EMIResponse(
        emi=round(emi, 2),
        total_payment=round(total_payment, 2),
        total_interest=round(total_interest, 2),
        principal=P
    )

# ─── Loan Listing & Filtering ───────────────────────────────────────────────────

@router.get("/", response_model=List[LoanProductResponse], summary="List all loan products")
def list_loans(
    loan_type: Optional[LoanType] = Query(None),
    min_amount: Optional[float] = Query(None),
    max_interest_rate: Optional[float] = Query(None),
    tenure_months: Optional[int] = Query(None),
    credit_score: Optional[int] = Query(None),
    employment_type: Optional[str] = Query(None),
    bank_id: Optional[int] = Query(None),
    sort_by: Optional[str] = Query("min_interest_rate"),  # min_interest_rate | max_amount
    db: Session = Depends(get_db)
):
    query = db.query(LoanProduct).filter(LoanProduct.is_active == True)
    if loan_type:
        query = query.filter(LoanProduct.loan_type == loan_type)
    if min_amount:
        query = query.filter(LoanProduct.max_amount >= min_amount)
        query = query.filter(LoanProduct.min_amount <= min_amount)
    if max_interest_rate:
        query = query.filter(LoanProduct.min_interest_rate <= max_interest_rate)
    if tenure_months:
        query = query.filter(LoanProduct.min_tenure_months <= tenure_months)
        query = query.filter(LoanProduct.max_tenure_months >= tenure_months)
    if credit_score:
        query = query.filter(LoanProduct.min_credit_score <= credit_score)
    if employment_type:
        query = query.filter(LoanProduct.employment_types.contains(employment_type))
    if bank_id:
        query = query.filter(LoanProduct.bank_id == bank_id)
    if sort_by == "min_interest_rate":
        query = query.order_by(LoanProduct.min_interest_rate.asc())
    elif sort_by == "max_amount":
        query = query.order_by(LoanProduct.max_amount.desc())
    return query.all()

@router.get("/{loan_id}", response_model=LoanProductResponse, summary="Get loan product details")
def get_loan(loan_id: int, db: Session = Depends(get_db)):
    loan = db.query(LoanProduct).filter(LoanProduct.id == loan_id, LoanProduct.is_active == True).first()
    if not loan:
        raise HTTPException(status_code=404, detail="Loan product not found")
    return loan

@router.get("/compare/list", response_model=List[LoanProductResponse], summary="Compare multiple loan products")
def compare_loans(ids: str = Query(..., description="Comma-separated loan IDs e.g. 1,2,3"), db: Session = Depends(get_db)):
    try:
        id_list = [int(i.strip()) for i in ids.split(",")]
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid IDs format")
    loans = db.query(LoanProduct).filter(LoanProduct.id.in_(id_list)).all()
    return loans

# ─── Bank Portal Scraping ───────────────────────────────────────────────────────

BANK_PORTAL_URLS = {
    "sbi": {
        "name": "State Bank of India",
        "portal": "https://sbi.co.in",
        "loans_page": "https://sbi.co.in/web/personal-banking/loans",
        "contact": "https://sbi.co.in/web/home/contact-us"
    },
    "hdfc": {
        "name": "HDFC Bank",
        "portal": "https://www.hdfcbank.com",
        "loans_page": "https://www.hdfcbank.com/personal/borrow/popular-loans",
        "contact": "https://www.hdfcbank.com/personal/tools-and-calculators/contact-us"
    },
    "icici": {
        "name": "ICICI Bank",
        "portal": "https://www.icicibank.com",
        "loans_page": "https://www.icicibank.com/personal-banking/loans",
        "contact": "https://www.icicibank.com/contact-us"
    },
    "axis": {
        "name": "Axis Bank",
        "portal": "https://www.axisbank.com",
        "loans_page": "https://www.axisbank.com/retail/loans",
        "contact": "https://www.axisbank.com/about-us/contact-us"
    },
    "kotak": {
        "name": "Kotak Mahindra Bank",
        "portal": "https://www.kotak.com",
        "loans_page": "https://www.kotak.com/en/personal-banking/loans.html",
        "contact": "https://www.kotak.com/en/contact-us.html"
    },
    "pnb": {
        "name": "Punjab National Bank",
        "portal": "https://www.pnbindia.in",
        "loans_page": "https://www.pnbindia.in/retail-loans.html",
        "contact": "https://www.pnbindia.in/contactus.html"
    },
    "bob": {
        "name": "Bank of Baroda",
        "portal": "https://www.bankofbaroda.in",
        "loans_page": "https://www.bankofbaroda.in/personal-banking/loans",
        "contact": "https://www.bankofbaroda.in/contact-us"
    },
}

@router.get("/portals/list", summary="Get all supported bank portals")
def get_bank_portals():
    return [
        {
            "bank_code": code,
            "bank_name": info["name"],
            "portal_url": info["portal"],
            "loans_page": info["loans_page"],
            "contact_page": info["contact"]
        }
        for code, info in BANK_PORTAL_URLS.items()
    ]

@router.get("/portals/{bank_code}/info", summary="Scrape bank portal info")
async def scrape_bank_portal(bank_code: str):
    bank_code = bank_code.lower()
    if bank_code not in BANK_PORTAL_URLS:
        raise HTTPException(status_code=404, detail=f"Bank '{bank_code}' not found. Available: {list(BANK_PORTAL_URLS.keys())}")
    
    info = BANK_PORTAL_URLS[bank_code]
    result = {
        "bank_code": bank_code,
        "bank_name": info["name"],
        "portal_url": info["portal"],
        "loans_page": info["loans_page"],
        "contact_page": info["contact"],
        "scraped_data": None,
        "error": None
    }
    
    try:
        headers = {"User-Agent": "Mozilla/5.0 (compatible; BankoBot/1.0)"}
        async with httpx.AsyncClient(timeout=10.0, follow_redirects=True) as client:
            resp = await client.get(info["portal"], headers=headers)
            if resp.status_code == 200:
                soup = BeautifulSoup(resp.text, "html.parser")
                title = soup.title.string.strip() if soup.title else info["name"]
                meta_desc = ""
                if soup.find("meta", {"name": "description"}):
                    meta_desc = soup.find("meta", {"name": "description"}).get("content", "")
                result["scraped_data"] = {
                    "page_title": title,
                    "meta_description": meta_desc,
                    "is_accessible": True,
                }
            else:
                result["scraped_data"] = {"is_accessible": False, "status_code": resp.status_code}
    except Exception as e:
        result["error"] = f"Could not scrape: {str(e)}"
        result["scraped_data"] = {"is_accessible": False}
    
    return result

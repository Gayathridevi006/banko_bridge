from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db, User, Bank, LoanProduct, UserRole
from schemas import BankResponse, BankUpdate, LoanProductCreate, LoanProductResponse
from auth_utils import get_current_active_user
from typing import List

router = APIRouter()

@router.get("/", response_model=List[BankResponse], summary="List all banks")
def list_banks(db: Session = Depends(get_db)):
    return db.query(Bank).all()

@router.get("/{bank_id}", response_model=BankResponse, summary="Get bank details")
def get_bank(bank_id: int, db: Session = Depends(get_db)):
    bank = db.query(Bank).filter(Bank.id == bank_id).first()
    if not bank:
        raise HTTPException(status_code=404, detail="Bank not found")
    return bank

@router.get("/me/profile", response_model=BankResponse, summary="Get my bank profile")
def get_my_bank_profile(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    if current_user.role != UserRole.BANK:
        raise HTTPException(status_code=403, detail="Not a bank account")
    bank = db.query(Bank).filter(Bank.user_id == current_user.id).first()
    if not bank:
        raise HTTPException(status_code=404, detail="Bank profile not found")
    return bank

@router.put("/me/profile", response_model=BankResponse, summary="Update my bank profile")
def update_bank_profile(
    update_data: BankUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if current_user.role != UserRole.BANK:
        raise HTTPException(status_code=403, detail="Not a bank account")
    bank = db.query(Bank).filter(Bank.user_id == current_user.id).first()
    for field, value in update_data.dict(exclude_unset=True).items():
        setattr(bank, field, value)
    db.commit()
    db.refresh(bank)
    return bank

@router.post("/me/loans", response_model=LoanProductResponse, summary="Add a loan product")
def add_loan_product(
    product: LoanProductCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if current_user.role != UserRole.BANK:
        raise HTTPException(status_code=403, detail="Only banks can add loan products")
    bank = db.query(Bank).filter(Bank.user_id == current_user.id).first()
    loan_product = LoanProduct(bank_id=bank.id, **product.dict())
    db.add(loan_product)
    db.commit()
    db.refresh(loan_product)
    return loan_product

@router.get("/me/loans", response_model=List[LoanProductResponse], summary="List my loan products")
def list_my_loans(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    if current_user.role != UserRole.BANK:
        raise HTTPException(status_code=403, detail="Not a bank account")
    bank = db.query(Bank).filter(Bank.user_id == current_user.id).first()
    return db.query(LoanProduct).filter(LoanProduct.bank_id == bank.id).all()

@router.put("/me/loans/{product_id}", response_model=LoanProductResponse, summary="Update a loan product")
def update_loan_product(
    product_id: int,
    product_data: LoanProductCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if current_user.role != UserRole.BANK:
        raise HTTPException(status_code=403, detail="Only banks can update loan products")
    bank = db.query(Bank).filter(Bank.user_id == current_user.id).first()
    product = db.query(LoanProduct).filter(LoanProduct.id == product_id, LoanProduct.bank_id == bank.id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Loan product not found")
    for field, value in product_data.dict(exclude_unset=True).items():
        setattr(product, field, value)
    db.commit()
    db.refresh(product)
    return product

@router.delete("/me/loans/{product_id}", summary="Delete a loan product")
def delete_loan_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if current_user.role != UserRole.BANK:
        raise HTTPException(status_code=403, detail="Only banks can delete loan products")
    bank = db.query(Bank).filter(Bank.user_id == current_user.id).first()
    product = db.query(LoanProduct).filter(LoanProduct.id == product_id, LoanProduct.bank_id == bank.id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Loan product not found")
    product.is_active = False
    db.commit()
    return {"message": "Loan product deactivated"}

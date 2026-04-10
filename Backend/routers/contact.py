from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db, ContactInquiry, Bank, User
from schemas import ContactInquiryCreate, ContactInquiryResponse
from auth_utils import get_current_active_user
from typing import List, Optional

router = APIRouter()

@router.post("/", response_model=ContactInquiryResponse, summary="Send an inquiry")
def send_inquiry(
    inquiry_data: ContactInquiryCreate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = None  # Optional auth
):
    if inquiry_data.bank_id:
        bank = db.query(Bank).filter(Bank.id == inquiry_data.bank_id).first()
        if not bank:
            raise HTTPException(status_code=404, detail="Bank not found")
    
    inquiry = ContactInquiry(
        user_id=current_user.id if current_user else None,
        bank_id=inquiry_data.bank_id,
        name=inquiry_data.name,
        email=inquiry_data.email,
        phone=inquiry_data.phone,
        subject=inquiry_data.subject,
        message=inquiry_data.message,
        inquiry_type=inquiry_data.inquiry_type,
    )
    db.add(inquiry)
    db.commit()
    db.refresh(inquiry)
    return inquiry

@router.post("/authenticated", response_model=ContactInquiryResponse, summary="Send inquiry (authenticated)")
def send_inquiry_auth(
    inquiry_data: ContactInquiryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if inquiry_data.bank_id:
        bank = db.query(Bank).filter(Bank.id == inquiry_data.bank_id).first()
        if not bank:
            raise HTTPException(status_code=404, detail="Bank not found")
    
    inquiry = ContactInquiry(
        user_id=current_user.id,
        bank_id=inquiry_data.bank_id,
        name=inquiry_data.name or current_user.full_name,
        email=inquiry_data.email or current_user.email,
        phone=inquiry_data.phone or current_user.phone,
        subject=inquiry_data.subject,
        message=inquiry_data.message,
        inquiry_type=inquiry_data.inquiry_type,
    )
    db.add(inquiry)
    db.commit()
    db.refresh(inquiry)
    return inquiry

@router.get("/my-inquiries", response_model=List[ContactInquiryResponse], summary="Get my submitted inquiries")
def get_my_inquiries(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    return db.query(ContactInquiry).filter(ContactInquiry.user_id == current_user.id).all()

@router.get("/bank-inquiries", response_model=List[ContactInquiryResponse], summary="Bank: view received inquiries")
def get_bank_inquiries(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    from database import UserRole
    if current_user.role != UserRole.BANK:
        raise HTTPException(status_code=403, detail="Only banks can view inquiries")
    from database import Bank
    bank = db.query(Bank).filter(Bank.user_id == current_user.id).first()
    return db.query(ContactInquiry).filter(ContactInquiry.bank_id == bank.id).all()

@router.put("/{inquiry_id}/status", summary="Bank: update inquiry status")
def update_inquiry_status(
    inquiry_id: int,
    status: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    from database import UserRole, Bank
    if current_user.role != UserRole.BANK:
        raise HTTPException(status_code=403, detail="Only banks can update inquiry status")
    bank = db.query(Bank).filter(Bank.user_id == current_user.id).first()
    inquiry = db.query(ContactInquiry).filter(ContactInquiry.id == inquiry_id, ContactInquiry.bank_id == bank.id).first()
    if not inquiry:
        raise HTTPException(status_code=404, detail="Inquiry not found")
    inquiry.status = status
    db.commit()
    return {"message": f"Status updated to {status}"}

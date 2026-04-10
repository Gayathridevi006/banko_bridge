from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db, User, LoanApplication, UserRole
from schemas import UserResponse, UserUpdate, LoanApplicationCreate, LoanApplicationResponse
from auth_utils import get_current_active_user
from typing import List

router = APIRouter()

@router.get("/me", response_model=UserResponse, summary="Get my profile")
def get_my_profile(current_user: User = Depends(get_current_active_user)):
    return current_user

@router.put("/me", response_model=UserResponse, summary="Update my profile")
def update_profile(update_data: UserUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    for field, value in update_data.dict(exclude_unset=True).items():
        setattr(current_user, field, value)
    db.commit()
    db.refresh(current_user)
    return current_user

@router.delete("/me", summary="Delete my account")
def delete_account(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    current_user.is_active = False
    db.commit()
    return {"message": "Account deactivated successfully"}

@router.post("/apply", response_model=LoanApplicationResponse, summary="Apply for a loan")
def apply_for_loan(
    application: LoanApplicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if current_user.role != UserRole.USER:
        raise HTTPException(status_code=403, detail="Only loan seekers can apply")
    
    loan_app = LoanApplication(
        user_id=current_user.id,
        loan_product_id=application.loan_product_id,
        requested_amount=application.requested_amount,
        requested_tenure_months=application.requested_tenure_months,
        purpose=application.purpose,
    )
    db.add(loan_app)
    db.commit()
    db.refresh(loan_app)
    return loan_app

@router.get("/my-applications", response_model=List[LoanApplicationResponse], summary="Get my applications")
def get_my_applications(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    return db.query(LoanApplication).filter(LoanApplication.user_id == current_user.id).all()

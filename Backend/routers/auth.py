from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from database import get_db, User, Bank, UserRole
from schemas import UserSignup, BankSignup, Token
from auth_utils import verify_password, get_password_hash, create_access_token

router = APIRouter()

@router.post("/signup/user", response_model=Token, summary="Register as a loan seeker")
def signup_user(user_data: UserSignup, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == user_data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(
        email=user_data.email,
        full_name=user_data.full_name,
        phone=user_data.phone,
        hashed_password=get_password_hash(user_data.password),
        role=UserRole.USER,
        date_of_birth=user_data.date_of_birth,
        annual_income=user_data.annual_income,
        employment_type=user_data.employment_type,
        city=user_data.city,
        state=user_data.state,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    token = create_access_token(data={"sub": user.email, "role": user.role})
    return Token(access_token=token, token_type="bearer", role=user.role, user_id=user.id, full_name=user.full_name)

@router.post("/signup/bank", response_model=Token, summary="Register as a bank")
def signup_bank(bank_data: BankSignup, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == bank_data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    if db.query(Bank).filter(Bank.bank_name == bank_data.bank_name).first():
        raise HTTPException(status_code=400, detail="Bank name already registered")

    user = User(
        email=bank_data.email,
        full_name=bank_data.full_name,
        phone=bank_data.phone,
        hashed_password=get_password_hash(bank_data.password),
        role=UserRole.BANK,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    bank = Bank(
        user_id=user.id,
        bank_name=bank_data.bank_name,
        bank_code=bank_data.bank_code.upper(),
        website_url=bank_data.website_url,
        contact_email=bank_data.contact_email or bank_data.email,
        contact_phone=bank_data.contact_phone or bank_data.phone,
        headquarters=bank_data.headquarters,
        established_year=bank_data.established_year,
        bank_type=bank_data.bank_type,
        description=bank_data.description,
    )
    db.add(bank)
    db.commit()
    db.refresh(bank)

    token = create_access_token(data={"sub": user.email, "role": user.role})
    return Token(access_token=token, token_type="bearer", role=user.role, user_id=user.id, full_name=user.full_name)

@router.post("/login", response_model=Token, summary="Login for users and banks")
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Account deactivated")
    
    token = create_access_token(data={"sub": user.email, "role": user.role})
    return Token(access_token=token, token_type="bearer", role=user.role, user_id=user.id, full_name=user.full_name)

@router.post("/logout", summary="Logout (client discards token)")
def logout():
    return {"message": "Logged out successfully. Please discard your token."}

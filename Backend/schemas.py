from pydantic import BaseModel, EmailStr, validator
from typing import Optional, List
from datetime import datetime
from database import UserRole, LoanType

# ─── Auth Schemas ───────────────────────────────────────────────────────────────

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    user_id: int
    full_name: str

class TokenData(BaseModel):
    email: Optional[str] = None

# ─── User Schemas ───────────────────────────────────────────────────────────────

class UserSignup(BaseModel):
    email: EmailStr
    full_name: str
    phone: str
    password: str
    date_of_birth: Optional[str] = None
    annual_income: Optional[float] = None
    employment_type: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    date_of_birth: Optional[str] = None
    annual_income: Optional[float] = None
    credit_score: Optional[int] = None
    employment_type: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None

class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str
    phone: Optional[str]
    role: UserRole
    is_active: bool
    is_verified: bool
    date_of_birth: Optional[str]
    annual_income: Optional[float]
    credit_score: Optional[int]
    employment_type: Optional[str]
    city: Optional[str]
    state: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

# ─── Bank Schemas ───────────────────────────────────────────────────────────────

class BankSignup(BaseModel):
    email: EmailStr
    password: str
    full_name: str  # contact person name
    phone: str
    bank_name: str
    bank_code: str
    website_url: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    headquarters: Optional[str] = None
    established_year: Optional[int] = None
    bank_type: str  # public/private/cooperative/foreign
    description: Optional[str] = None

class BankUpdate(BaseModel):
    bank_name: Optional[str] = None
    logo_url: Optional[str] = None
    website_url: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    headquarters: Optional[str] = None
    description: Optional[str] = None

class BankResponse(BaseModel):
    id: int
    bank_name: str
    bank_code: str
    logo_url: Optional[str]
    website_url: Optional[str]
    contact_email: Optional[str]
    contact_phone: Optional[str]
    headquarters: Optional[str]
    established_year: Optional[int]
    bank_type: str
    description: Optional[str]
    is_verified: bool

    class Config:
        from_attributes = True

# ─── Loan Product Schemas ───────────────────────────────────────────────────────

class LoanProductCreate(BaseModel):
    loan_type: LoanType
    product_name: str
    min_amount: float
    max_amount: float
    min_tenure_months: int
    max_tenure_months: int
    min_interest_rate: float
    max_interest_rate: float
    processing_fee_percent: Optional[float] = 0.0
    processing_fee_min: Optional[float] = 0.0
    processing_fee_max: Optional[float] = 0.0
    prepayment_penalty: Optional[str] = "Nil"
    min_credit_score: Optional[int] = 650
    min_income: Optional[float] = 0.0
    employment_types: Optional[str] = "salaried,self-employed"
    features: Optional[str] = None
    eligibility_criteria: Optional[str] = None
    documents_required: Optional[str] = None

class LoanProductResponse(BaseModel):
    id: int
    bank_id: int
    loan_type: LoanType
    product_name: str
    min_amount: float
    max_amount: float
    min_tenure_months: int
    max_tenure_months: int
    min_interest_rate: float
    max_interest_rate: float
    processing_fee_percent: float
    processing_fee_min: float
    processing_fee_max: float
    prepayment_penalty: Optional[str]
    min_credit_score: int
    min_income: float
    employment_types: str
    features: Optional[str]
    eligibility_criteria: Optional[str]
    documents_required: Optional[str]
    is_active: bool
    bank: BankResponse

    class Config:
        from_attributes = True

# ─── Loan Application Schemas ───────────────────────────────────────────────────

class LoanApplicationCreate(BaseModel):
    loan_product_id: int
    requested_amount: float
    requested_tenure_months: int
    purpose: Optional[str] = None

class LoanApplicationResponse(BaseModel):
    id: int
    user_id: int
    loan_product_id: int
    requested_amount: float
    requested_tenure_months: int
    purpose: Optional[str]
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

# ─── Contact Schemas ─────────────────────────────────────────────────────────────

class ContactInquiryCreate(BaseModel):
    bank_id: Optional[int] = None
    name: str
    email: EmailStr
    phone: Optional[str] = None
    subject: Optional[str] = None
    message: str
    inquiry_type: Optional[str] = "general"  # general/loan_query/complaint/callback

class ContactInquiryResponse(BaseModel):
    id: int
    name: str
    email: str
    subject: Optional[str]
    message: str
    inquiry_type: Optional[str]
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

# ─── Loan Filter/Compare Schemas ───────────────────────────────────────────────

class LoanFilterParams(BaseModel):
    loan_type: Optional[LoanType] = None
    amount: Optional[float] = None
    tenure_months: Optional[int] = None
    max_interest_rate: Optional[float] = None
    credit_score: Optional[int] = None
    employment_type: Optional[str] = None

class EMICalculation(BaseModel):
    principal: float
    annual_rate: float
    tenure_months: int

class EMIResponse(BaseModel):
    emi: float
    total_payment: float
    total_interest: float
    principal: float

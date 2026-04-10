from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey, Enum
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime
import enum

SQLALCHEMY_DATABASE_URL = "sqlite:///./banko.db"

engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class UserRole(str, enum.Enum):
    USER = "user"
    BANK = "bank"
    ADMIN = "admin"

class LoanType(str, enum.Enum):
    HOME = "home"
    PERSONAL = "personal"
    CAR = "car"
    EDUCATION = "education"
    BUSINESS = "business"
    GOLD = "gold"

# ─── Models ────────────────────────────────────────────────────────────────────

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=False)
    phone = Column(String)
    hashed_password = Column(String, nullable=False)
    role = Column(Enum(UserRole), default=UserRole.USER)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    # User-specific fields
    date_of_birth = Column(String)
    annual_income = Column(Float)
    credit_score = Column(Integer)
    employment_type = Column(String)  # salaried / self-employed
    city = Column(String)
    state = Column(String)
    # Relationships
    applications = relationship("LoanApplication", back_populates="user")
    inquiries = relationship("ContactInquiry", back_populates="user")

class Bank(Base):
    __tablename__ = "banks"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    bank_name = Column(String, unique=True, nullable=False)
    bank_code = Column(String, unique=True)
    logo_url = Column(String)
    website_url = Column(String)
    contact_email = Column(String)
    contact_phone = Column(String)
    headquarters = Column(String)
    established_year = Column(Integer)
    bank_type = Column(String)  # public / private / cooperative / foreign
    description = Column(Text)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    # Relationships
    loan_products = relationship("LoanProduct", back_populates="bank")
    user = relationship("User")
    inquiries = relationship("ContactInquiry", back_populates="bank")

class LoanProduct(Base):
    __tablename__ = "loan_products"
    id = Column(Integer, primary_key=True, index=True)
    bank_id = Column(Integer, ForeignKey("banks.id"))
    loan_type = Column(Enum(LoanType), nullable=False)
    product_name = Column(String, nullable=False)
    min_amount = Column(Float, nullable=False)
    max_amount = Column(Float, nullable=False)
    min_tenure_months = Column(Integer, nullable=False)
    max_tenure_months = Column(Integer, nullable=False)
    min_interest_rate = Column(Float, nullable=False)  # annual %
    max_interest_rate = Column(Float, nullable=False)
    processing_fee_percent = Column(Float, default=0.0)
    processing_fee_min = Column(Float, default=0.0)
    processing_fee_max = Column(Float, default=0.0)
    prepayment_penalty = Column(String)
    min_credit_score = Column(Integer, default=650)
    min_income = Column(Float, default=0.0)
    employment_types = Column(String, default="salaried,self-employed")
    features = Column(Text)  # JSON list stored as string
    eligibility_criteria = Column(Text)
    documents_required = Column(Text)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    # Relationships
    bank = relationship("Bank", back_populates="loan_products")
    applications = relationship("LoanApplication", back_populates="loan_product")

class LoanApplication(Base):
    __tablename__ = "loan_applications"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    loan_product_id = Column(Integer, ForeignKey("loan_products.id"))
    requested_amount = Column(Float)
    requested_tenure_months = Column(Integer)
    purpose = Column(String)
    status = Column(String, default="pending")  # pending/approved/rejected/processing
    created_at = Column(DateTime, default=datetime.utcnow)
    # Relationships
    user = relationship("User", back_populates="applications")
    loan_product = relationship("LoanProduct", back_populates="applications")

class ContactInquiry(Base):
    __tablename__ = "contact_inquiries"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    bank_id = Column(Integer, ForeignKey("banks.id"), nullable=True)
    name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    phone = Column(String)
    subject = Column(String)
    message = Column(Text, nullable=False)
    inquiry_type = Column(String)  # general / loan_query / complaint / callback
    status = Column(String, default="open")
    created_at = Column(DateTime, default=datetime.utcnow)
    # Relationships
    user = relationship("User", back_populates="inquiries")
    bank = relationship("Bank", back_populates="inquiries")

def create_tables():
    Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

from sqlalchemy import Column, Integer, String, Float, Enum, Boolean, DateTime, ForeignKey, SmallInteger
from sqlalchemy.sql import func
import enum
from ..database import Base

class Gender(str, enum.Enum):
    MALE = "Male"
    FEMALE = "Female"
    OTHER = "Other"

class ContractType(str, enum.Enum):
    MONTH_TO_MONTH = "Month-to-month"
    ONE_YEAR = "One year"
    TWO_YEAR = "Two year"

class InternetService(str, enum.Enum):
    DSL = "DSL"
    FIBER_OPTIC = "Fiber optic"
    NO = "No"

class PaymentMethod(str, enum.Enum):
    CREDIT_CARD = "Credit card"
    BANK_TRANSFER = "Bank transfer"
    ELECTRONIC_CHECK = "Electronic check"
    MAILED_CHECK = "Mailed check"

class ChurnStatus(str, enum.Enum):
    ACTIVE = "Active"
    CHURNED = "Churned"
    AT_RISK = "At Risk"

class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(String(50), unique=True, index=True, nullable=False)
    customer_name = Column(String(150))
    email = Column(String(255))
    gender = Column(Enum(Gender))
    age = Column(Integer)
    tenure = Column(SmallInteger)
    monthly_charges = Column(Float)
    total_charges = Column(Float)
    contract_type = Column(Enum(ContractType))
    internet_service = Column(Enum(InternetService))
    payment_method = Column(Enum(PaymentMethod))
    tech_support = Column(String(10)) # Yes, No
    online_security = Column(String(10)) # Yes, No
    support_tickets = Column(SmallInteger, default=0)
    churn_status = Column(Enum(ChurnStatus), default=ChurnStatus.ACTIVE)
    is_deleted = Column(Boolean, default=False)
    
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

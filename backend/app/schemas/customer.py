from pydantic import BaseModel, EmailStr, ConfigDict, Field
from typing import Optional
from datetime import datetime
from ..models.customer import Gender, ContractType, InternetService, PaymentMethod, ChurnStatus

class CustomerBase(BaseModel):
    customer_id: str
    customer_name: str
    email: Optional[EmailStr] = None
    gender: Gender
    age: int = Field(ge=18, le=90)
    tenure: int = Field(ge=0, le=72)
    monthly_charges: float = Field(ge=0)
    total_charges: float = Field(ge=0)
    contract_type: ContractType
    internet_service: InternetService
    payment_method: PaymentMethod
    tech_support: str
    online_security: str
    support_tickets: int = 0

class CustomerCreate(CustomerBase):
    pass

class CustomerUpdate(BaseModel):
    customer_name: Optional[str] = None
    email: Optional[EmailStr] = None
    gender: Optional[Gender] = None
    age: Optional[int] = None
    tenure: Optional[int] = None
    monthly_charges: Optional[float] = None
    total_charges: Optional[float] = None
    contract_type: Optional[ContractType] = None
    internet_service: Optional[InternetService] = None
    payment_method: Optional[PaymentMethod] = None
    tech_support: Optional[str] = None
    online_security: Optional[str] = None
    support_tickets: Optional[int] = None
    churn_status: Optional[ChurnStatus] = None

class CustomerOut(CustomerBase):
    id: int
    churn_status: ChurnStatus
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)

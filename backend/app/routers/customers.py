from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from ..models.customer import Customer
from ..models.user import User, UserRole
from ..schemas.customer import CustomerCreate, CustomerUpdate, CustomerOut
from ..dependencies import get_current_active_user, RoleChecker

router = APIRouter()
allow_analyst = RoleChecker([UserRole.ADMIN, UserRole.ANALYST])

@router.get("/", response_model=List[CustomerOut])
def get_customers(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(allow_analyst)
):
    query = db.query(Customer).filter(Customer.is_deleted == False)
    if search:
        query = query.filter(
            (Customer.customer_name.ilike(f"%{search}%")) | 
            (Customer.email.ilike(f"%{search}%")) |
            (Customer.customer_id.ilike(f"%{search}%"))
        )
    return query.offset(skip).limit(limit).all()

@router.post("/", response_model=CustomerOut)
def create_customer(
    customer_in: CustomerCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(allow_analyst)
):
    db_customer = db.query(Customer).filter(Customer.customer_id == customer_in.customer_id).first()
    if db_customer:
        raise HTTPException(status_code=400, detail="Customer ID already exists")
    
    new_customer = Customer(
        **customer_in.model_dump(),
        created_by=current_user.id
    )
    db.add(new_customer)
    db.commit()
    db.refresh(new_customer)
    return new_customer

@router.get("/{id}", response_model=CustomerOut)
def get_customer(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(allow_analyst)
):
    customer = db.query(Customer).filter(Customer.id == id, Customer.is_deleted == False).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer

@router.put("/{id}", response_model=CustomerOut)
def update_customer(
    id: int,
    customer_in: CustomerUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(allow_analyst)
):
    customer = db.query(Customer).filter(Customer.id == id, Customer.is_deleted == False).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    update_data = customer_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(customer, field, value)
    
    db.commit()
    db.refresh(customer)
    return customer

@router.delete("/{id}")
def delete_customer(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(allow_analyst)
):
    customer = db.query(Customer).filter(Customer.id == id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    customer.is_deleted = True
    db.commit()
    return {"message": "Customer soft-deleted successfully"}

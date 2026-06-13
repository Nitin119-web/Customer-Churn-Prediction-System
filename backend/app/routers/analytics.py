from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from ..database import get_db
from ..models.customer import Customer, ChurnStatus
from ..models.prediction import Prediction
from ..models.user import User, UserRole
from ..dependencies import get_current_active_user, RoleChecker

router = APIRouter()
allow_viewer = RoleChecker([UserRole.ADMIN, UserRole.ANALYST, UserRole.VIEWER])

@router.get("/dashboard")
def get_dashboard_stats(db: Session = Depends(get_db), current_user: User = Depends(allow_viewer)):
    total_customers = db.query(Customer).count()
    churned_customers = db.query(Customer).filter(Customer.churn_status == ChurnStatus.CHURNED).count()
    at_risk_customers = db.query(Customer).filter(Customer.churn_status == ChurnStatus.AT_RISK).count()
    
    # Revenue at risk
    revenue_at_risk = db.query(func.sum(Customer.monthly_charges)).filter(
        (Customer.churn_status == ChurnStatus.AT_RISK) | 
        (Customer.churn_status == ChurnStatus.CHURNED)
    ).scalar() or 0
    
    return {
        "total_customers": total_customers,
        "churned_customers": churned_customers,
        "at_risk_customers": at_risk_customers,
        "churn_rate": (churned_customers / total_customers * 100) if total_customers > 0 else 0,
        "revenue_at_risk": float(revenue_at_risk)
    }

@router.get("/risk-distribution")
def get_risk_distribution(db: Session = Depends(get_db)):
    # Group by risk level in predictions
    dist = db.query(Prediction.risk_level, func.count(Prediction.id)).group_by(Prediction.risk_level).all()
    return {row[0]: row[1] for row in dist}

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
import pandas as pd
import io
from typing import List
from ..database import get_db
from ..models.customer import Customer
from ..models.prediction import Prediction
from ..models.user import User, UserRole
from ..ml.predictor import predictor
from ..dependencies import get_current_active_user, RoleChecker
from ..schemas.customer import CustomerBase

router = APIRouter()
allow_analyst = RoleChecker([UserRole.ADMIN, UserRole.ANALYST])

@router.post("/single/{customer_internal_id}")
def predict_single(
    customer_internal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(allow_analyst)
):
    customer = db.query(Customer).filter(Customer.id == customer_internal_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    # Prepare data for model
    # Need to map DB model fields to expected model input
    input_data = {
        'gender': customer.gender.value,
        'SeniorCitizen': 1 if customer.age > 65 else 0, # Approximation
        'Partner': 'Yes', # Placeholder or add field
        'Dependents': 'No', # Placeholder
        'tenure': customer.tenure,
        'PhoneService': 'Yes',
        'MultipleLines': 'No',
        'InternetService': customer.internet_service.value,
        'OnlineSecurity': customer.online_security,
        'OnlineBackup': 'No',
        'DeviceProtection': 'No',
        'TechSupport': customer.tech_support,
        'StreamingTV': 'No',
        'StreamingMovies': 'No',
        'Contract': customer.contract_type.value,
        'PaperlessBilling': 'Yes',
        'PaymentMethod': customer.payment_method.value,
        'MonthlyCharges': customer.monthly_charges,
        'TotalCharges': customer.total_charges,
        'SupportTickets': customer.support_tickets
    }
    
    try:
        result = predictor.predict(input_data)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
    # Save prediction to DB
    db_prediction = Prediction(
        customer_id=customer.id,
        model_version="xgboost-v1",
        churn_probability=result["churn_probability"],
        prediction=result["prediction"],
        risk_level=result["risk_level"],
        confidence_score=result["confidence_score"],
        recommendation=result["recommendation"],
        shap_values=result["shap_values"],
        predicted_by=current_user.id
    )
    
    # Update customer status
    customer.churn_status = result["risk_level"]
    
    db.add(db_prediction)
    db.commit()
    db.refresh(db_prediction)
    
    return result

@router.post("/bulk")
async def predict_bulk(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(allow_analyst)
):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")
    
    contents = await file.read()
    df = pd.read_csv(io.BytesIO(contents))
    
    # Simple implementation: run predictor in loop
    # In production, this should be a background task (e.g. Celery/ARQ)
    results = []
    for _, row in df.iterrows():
        input_data = row.to_dict()
        try:
            res = predictor.predict(input_data)
            results.append({**input_data, **res})
        except:
            continue
            
    return {"processed": len(results), "data": results}

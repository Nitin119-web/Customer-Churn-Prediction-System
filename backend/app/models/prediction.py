from sqlalchemy import Column, Integer, Float, String, Enum, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func
import enum
from ..database import Base

class PredictionResult(str, enum.Enum):
    CHURN = "Churn"
    NO_CHURN = "No Churn"

class RiskLevel(str, enum.Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"

class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"))
    model_version = Column(String(50))
    churn_probability = Column(Float)
    prediction = Column(Enum(PredictionResult))
    risk_level = Column(Enum(RiskLevel))
    confidence_score = Column(Float)
    recommendation = Column(String(1000))
    shap_values = Column(JSON)
    
    predicted_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

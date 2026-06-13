from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey
from sqlalchemy.sql import func
from ..database import Base

class MLModel(Base):
    __tablename__ = "ml_models"

    id = Column(Integer, primary_key=True, index=True)
    model_name = Column(String(100))
    model_version = Column(String(50))
    file_path = Column(String(500))
    accuracy = Column(Float)
    precision_score = Column(Float)
    recall_score = Column(Float)
    f1_score = Column(Float)
    roc_auc = Column(Float)
    training_rows = Column(Integer)
    is_active = Column(Boolean, default=False)
    
    trained_by = Column(Integer, ForeignKey("users.id"))
    trained_at = Column(DateTime(timezone=True), server_default=func.now())

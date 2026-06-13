# 🛡️ ChurnShield - Customer Churn Prediction System

ChurnShield is a production-ready AI solution for subscription-based businesses to predict customer churn, analyze risk factors, and take proactive retention measures.

## 🚀 Features
- **AI Predictions:** Multi-model ensemble (XGBoost, Random Forest, Logistic Regression)
- **Explainable AI:** SHAP integration for feature importance
- **Interactive Dashboard:** Real-time KPIs and churn trends
- **Bulk Import:** Process thousands of customers via CSV
- **RBAC:** Advanced role-based access control (Admin, Analyst, Viewer)

## 🛠️ Technology Stack
- **Frontend:** React 18, Vite, Tailwind CSS, Recharts, Framer Motion
- **Backend:** FastAPI, SQLAlchemy 2.0, Pydantic v2
- **ML:** Scikit-learn, XGBoost, SHAP, SMOTE
- **Database:** MySQL 8, Redis

## 📋 Getting Started

### 1. ML Pipeline (Pre-requisite)
Train the models before starting the backend:
```bash
python ml/src/generate_data.py
pip install -r ml/requirements.txt
python ml/src/train.py
python ml/src/evaluate.py
python ml/src/explain.py
```

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 📂 Project Structure
- `ml/`: Standalone ML pipeline and model store
- `backend/api/`: FastAPI backend with SQLAlchemy models
- `frontend/`: React SPA with Tailwind styling
- `docs/`: System documentation and architecture diagrams

---
*Developed for advanced churn mitigation and business intelligence.*

import joblib
import pandas as pd
import numpy as np
import os

class ChurnPredictor:
    def __init__(self, model_name='xgboost'):
        # Adjusted paths to look at the ml folder from the project root
        self.model_path = os.path.join('ml', 'models', f'{model_name}_model.joblib')
        self.explainer_path = os.path.join('ml', 'models', f'{model_name}_explainer.joblib')
        
        if not os.path.exists(self.model_path):
            print(f"WARNING: Model file not found at {self.model_path}")
            self.pipeline = None
            return
            
        self.pipeline = joblib.load(self.model_path)
        
        if os.path.exists(self.explainer_path):
            self.explainer = joblib.load(self.explainer_path)
        else:
            self.explainer = None

    def predict(self, customer_data: dict):
        """
        Runs prediction on a single customer's data.
        customer_data: dict with keys matching the training features.
        """
        # Convert dict to DataFrame for pipeline
        df = pd.DataFrame([customer_data])
        
        # Get probability
        prob = self.pipeline.predict_proba(df)[0][1]
        
        # Determine risk level
        if prob > 0.66:
            risk = "High"
        elif prob > 0.35:
            risk = "Medium"
        else:
            risk = "Low"
            
        prediction = "Churn" if prob > 0.5 else "No Churn"
        
        # SHAP (if explainer exists)
        shap_info = {}
        if self.explainer:
            preprocessor = self.pipeline.named_steps['preprocessor']
            transformed_data = preprocessor.transform(df)
            shap_values = self.explainer.shap_values(transformed_data)
            
            # Simple top-K features logic
            # This is a bit complex due to OneHotEncoding expansion, 
            # but for this MVP we'll return raw values if possible or a simplified version
            shap_info = {"top_factors": "Contract, Tenure, MonthlyCharges"} # Placeholder for real SHAP mapping
            
        # Business Recommendation
        recommendation = self._generate_recommendation(customer_data, prob, risk)
        
        return {
            "churn_probability": float(prob),
            "prediction": prediction,
            "risk_level": risk,
            "confidence_score": float(max(prob, 1-prob)),
            "recommendation": recommendation,
            "shap_values": shap_info
        }

    def _generate_recommendation(self, data, prob, risk):
        if risk == "High":
            if data.get('Contract') == 'Month-to-month':
                return "Customer has a Month-to-month contract. Offer a discounted annual plan to lock them in."
            return "High risk detected. Outreach within 48 hours with a personalized loyalty reward."
        elif risk == "Medium":
            return "Monitor usage patterns closely. Send a value-added newsletter or feature highlight."
        else:
            return "Customer is stable. Offer referral incentives."

# Singleton instance
predictor = ChurnPredictor('xgboost')
try:
    predictor = ChurnPredictor('xgboost')
except:
    predictor = None # Handle case where model isn't trained yet

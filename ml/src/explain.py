import shap
import joblib
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import os
from data_pipeline import load_and_clean_data, split_data

def generate_explanations(model_name='xgboost'):
    # Load data
    df = load_and_clean_data('ml/data/raw/customer_churn_data.csv')
    _, X_test, _, _ = split_data(df)
    
    # Load model
    pipeline = joblib.load(f'ml/models/{model_name}_model.joblib')
    
    # Get preprocessor and model from pipeline
    preprocessor = pipeline.named_steps['preprocessor']
    model = pipeline.named_steps['classifier']
    
    # Transform data
    X_test_transformed = preprocessor.transform(X_test)
    
    # Get feature names after transformation
    cat_features = preprocessor.transformers_[1][1].named_steps['onehot'].get_feature_names_out()
    num_features = preprocessor.transformers_[0][2]
    feature_names = list(num_features) + list(cat_features)
    
    # SHAP Explainer
    # For simplicity, we use TreeExplainer for XGBoost
    if 'xgboost' in model_name or 'random_forest' in model_name:
        explainer = shap.TreeExplainer(model)
        shap_values = explainer.shap_values(X_test_transformed)
        
        # Plot Global Feature Importance
        plt.figure(figsize=(10, 8))
        shap.summary_plot(shap_values, X_test_transformed, feature_names=feature_names, show=False)
        plt.title(f'SHAP Global Feature Importance - {model_name}')
        plt.tight_layout()
        os.makedirs('ml/reports', exist_ok=True)
        plt.savefig(f'ml/reports/shap_summary_{model_name}.png')
        plt.close()
        
        # Save explainer for later use in API
        joblib.dump(explainer, f'ml/models/{model_name}_explainer.joblib')
        print(f"SHAP explanations generated for {model_name}")
    else:
        print(f"SHAP Explainer for {model_name} not implemented in this script.")

if __name__ == "__main__":
    generate_explanations('xgboost')

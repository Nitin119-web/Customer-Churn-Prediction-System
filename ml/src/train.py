import os
import joblib
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier
from imblearn.over_sampling import SMOTE
from imblearn.pipeline import Pipeline as ImbPipeline
from data_pipeline import load_and_clean_data, split_data
from feature_engineering import create_preprocessor, save_preprocessor

def train_models():
    # Load data
    df = load_and_clean_data('ml/data/raw/customer_churn_data.csv')
    X_train, X_test, y_train, y_test = split_data(df)
    
    # Create preprocessor
    preprocessor, num_features, cat_features = create_preprocessor(X_train)
    
    # Define models to train
    models = {
        'logistic_regression': LogisticRegression(max_iter=1000, random_state=42),
        'random_forest': RandomForestClassifier(n_estimators=100, random_state=42),
        'xgboost': XGBClassifier(use_label_encoder=False, eval_metric='logloss', random_state=42)
    }
    
    os.makedirs('ml/models', exist_ok=True)
    
    best_results = {}
    
    for name, model in models.items():
        print(f"Training {name}...")
        
        # Create pipeline with SMOTE
        pipeline = ImbPipeline(steps=[
            ('preprocessor', preprocessor),
            ('smote', SMOTE(random_state=42)),
            ('classifier', model)
        ])
        
        # Train
        pipeline.fit(X_train, y_train)
        
        # Save model
        model_path = f'ml/models/{name}_model.joblib'
        joblib.dump(pipeline, model_path)
        print(f"Saved {name} model to {model_path}")
        
    return X_test, y_test

if __name__ == "__main__":
    X_test, y_test = train_models()
    print("Training complete.")

import joblib
import pandas as pd
import numpy as np
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score, confusion_matrix
import matplotlib.pyplot as plt
import seaborn as sns
import os
from data_pipeline import load_and_clean_data, split_data

def evaluate_models():
    # Load data
    df = load_and_clean_data('ml/data/raw/customer_churn_data.csv')
    _, X_test, _, y_test = split_data(df)
    
    model_files = [f for f in os.listdir('ml/models') if f.endswith('_model.joblib')]
    
    results = []
    os.makedirs('ml/reports', exist_ok=True)
    
    for model_file in model_files:
        model_name = model_file.replace('_model.joblib', '')
        pipeline = joblib.load(f'ml/models/{model_file}')
        
        y_pred = pipeline.predict(X_test)
        y_prob = pipeline.predict_proba(X_test)[:, 1]
        
        metrics = {
            'model': model_name,
            'accuracy': accuracy_score(y_test, y_pred),
            'precision': precision_score(y_test, y_pred),
            'recall': recall_score(y_test, y_pred),
            'f1_score': f1_score(y_test, y_pred),
            'roc_auc': roc_auc_score(y_test, y_prob)
        }
        results.append(metrics)
        
        # Confusion Matrix plot
        cm = confusion_matrix(y_test, y_pred)
        plt.figure(figsize=(8, 6))
        sns.heatmap(cm, annot=True, fmt='d', cmap='Blues')
        plt.title(f'Confusion Matrix - {model_name}')
        plt.ylabel('Actual')
        plt.xlabel('Predicted')
        plt.savefig(f'ml/reports/cm_{model_name}.png')
        plt.close()
        
    results_df = pd.DataFrame(results)
    results_df.to_csv('ml/reports/model_evaluation.csv', index=False)
    print("Evaluation complete. Results saved to ml/reports/")
    print(results_df)

if __name__ == "__main__":
    evaluate_models()

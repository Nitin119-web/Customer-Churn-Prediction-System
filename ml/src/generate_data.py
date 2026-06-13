import pandas as pd
import numpy as np
import os

def generate_synthetic_data(n_samples=5000):
    np.random.seed(42)
    
    data = {
        'customerID': [f'CUST-{i:05d}' for i in range(n_samples)],
        'gender': np.random.choice(['Male', 'Female'], n_samples),
        'SeniorCitizen': np.random.choice([0, 1], n_samples, p=[0.8, 0.2]),
        'Partner': np.random.choice(['Yes', 'No'], n_samples),
        'Dependents': np.random.choice(['Yes', 'No'], n_samples),
        'tenure': np.random.randint(0, 73, n_samples),
        'PhoneService': np.random.choice(['Yes', 'No'], n_samples),
        'MultipleLines': np.random.choice(['No phone service', 'No', 'Yes'], n_samples),
        'InternetService': np.random.choice(['DSL', 'Fiber optic', 'No'], n_samples),
        'OnlineSecurity': np.random.choice(['No', 'Yes', 'No internet service'], n_samples),
        'OnlineBackup': np.random.choice(['No', 'Yes', 'No internet service'], n_samples),
        'DeviceProtection': np.random.choice(['No', 'Yes', 'No internet service'], n_samples),
        'TechSupport': np.random.choice(['No', 'Yes', 'No internet service'], n_samples),
        'StreamingTV': np.random.choice(['No', 'Yes', 'No internet service'], n_samples),
        'StreamingMovies': np.random.choice(['No', 'Yes', 'No internet service'], n_samples),
        'Contract': np.random.choice(['Month-to-month', 'One year', 'Two year'], n_samples),
        'PaperlessBilling': np.random.choice(['Yes', 'No'], n_samples),
        'PaymentMethod': np.random.choice(['Electronic check', 'Mailed check', 'Bank transfer (automatic)', 'Credit card (automatic)'], n_samples),
        'MonthlyCharges': np.random.uniform(18.0, 120.0, n_samples).round(2),
    }
    
    df = pd.DataFrame(data)
    
    # TotalCharges is roughly tenure * MonthlyCharges
    df['TotalCharges'] = (df['tenure'] * df['MonthlyCharges'] + np.random.normal(0, 50, n_samples)).round(2)
    df.loc[df['tenure'] == 0, 'TotalCharges'] = 0.0
    df['TotalCharges'] = df['TotalCharges'].apply(lambda x: max(0.0, x))
    
    # Simplified Churn logic to ensure some correlation
    # Churn probability increases with: Fiber optic, Month-to-month, High MonthlyCharges, Low tenure
    churn_prob = (
        (df['Contract'] == 'Month-to-month').astype(int) * 0.4 +
        (df['InternetService'] == 'Fiber optic').astype(int) * 0.2 +
        (df['MonthlyCharges'] > 80).astype(int) * 0.1 +
        (df['tenure'] < 12).astype(int) * 0.2 +
        np.random.normal(0, 0.1, n_samples)
    )
    
    df['Churn'] = (churn_prob > 0.5).map({True: 'Yes', False: 'No'})
    
    # Add support tickets (as mentioned in the prompt requirements)
    df['SupportTickets'] = np.random.poisson(0.5, n_samples)
    df.loc[df['Churn'] == 'Yes', 'SupportTickets'] += np.random.randint(1, 4, (df['Churn'] == 'Yes').sum())

    os.makedirs('ml/data/raw', exist_ok=True)
    df.to_csv('ml/data/raw/customer_churn_data.csv', index=False)
    print(f"Generated {n_samples} samples and saved to ml/data/raw/customer_churn_data.csv")

if __name__ == "__main__":
    generate_synthetic_data()

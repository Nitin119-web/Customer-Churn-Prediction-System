import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split

def load_and_clean_data(file_path):
    """
    Loads the dataset and performs initial cleaning.
    """
    df = pd.read_csv(file_path)
    
    # Drop CustomerID as it's not a feature
    if 'customerID' in df.columns:
        df = df.drop('customerID', axis=1)
    
    # Handle TotalCharges if it was read as string (common issue in this dataset)
    if df['TotalCharges'].dtype == 'object':
        df['TotalCharges'] = pd.to_numeric(df['TotalCharges'], errors='coerce')
        df['TotalCharges'] = df['TotalCharges'].fillna(0)
    
    return df

def split_data(df, target_column='Churn', test_size=0.2, random_state=42):
    """
    Splits data into train and test sets.
    """
    X = df.drop(target_column, axis=1)
    y = df[target_column].apply(lambda x: 1 if x == 'Yes' else 0)
    
    return train_test_split(X, y, test_size=test_size, random_state=random_state, stratify=y)

if __name__ == "__main__":
    df = load_and_clean_data('ml/data/raw/customer_churn_data.csv')
    X_train, X_test, y_train, y_test = split_data(df)
    print(f"Data loaded. Train shape: {X_train.shape}, Test shape: {X_test.shape}")

import os
import sqlite3
import pandas as pd
import pickle
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
import numpy as np

DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'collected_data.db')
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'model.pkl')

def load_data():
    """Load all data from SQLite database"""
    conn = sqlite3.connect(DB_PATH)
    
    query = '''
        SELECT 
            latency, jitter, packet_loss, download, upload, hops,
            temp, humidity, wind, rain, pressure, clouds,
            stability_label
        FROM network_data
        WHERE stability_label IS NOT NULL
    '''
    
    df = pd.read_sql_query(query, conn)
    conn.close()
    
    return df

def train_model():
    """Train the RandomForest model"""
    print("Loading data from database...")
    df = load_data()
    
    if df.empty:
        print("No data found in database. Please run collectors first.")
        return
    
    print(f"Loaded {len(df)} records")
    
    # Feature columns
    feature_cols = [
        'latency', 'jitter', 'packet_loss', 'download', 'upload', 'hops',
        'temp', 'humidity', 'wind', 'rain', 'pressure', 'clouds'
    ]
    
    # Check if all columns exist
    missing_cols = [col for col in feature_cols if col not in df.columns]
    if missing_cols:
        print(f"Warning: Missing columns: {missing_cols}")
        feature_cols = [col for col in feature_cols if col in df.columns]
    
    X = df[feature_cols]
    y = df['stability_label']
    
    # Fill missing values with median
    X = X.fillna(X.median())
    
    # Check if we have enough data
    if len(X) < 10:
        print(f"Not enough data for training (need at least 10 samples, got {len(X)})")
        print("Creating a default model...")
        # Create a simple default model
        model = RandomForestClassifier(n_estimators=100, random_state=42)
        # Train on minimal data
        X_minimal = pd.DataFrame({
            'latency': [50, 200],
            'jitter': [5, 20],
            'packet_loss': [0, 5],
            'download': [50, 2],
            'upload': [20, 1],
            'hops': [10, 15],
            'temp': [20, 25],
            'humidity': [50, 60],
            'wind': [5, 25],
            'rain': [0, 15],
            'pressure': [1013, 1000],
            'clouds': [30, 90]
        })
        y_minimal = pd.Series([0, 1])
        model.fit(X_minimal, y_minimal)
    else:
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y if len(y.unique()) > 1 else None
        )
        
        print(f"Training on {len(X_train)} samples, testing on {len(X_test)} samples")
        
        # Train model
        print("Training RandomForest model...")
        model = RandomForestClassifier(
            n_estimators=100,
            max_depth=10,
            random_state=42,
            n_jobs=-1
        )
        
        model.fit(X_train, y_train)
        
        # Evaluate
        y_pred = model.predict(X_test)
        accuracy = accuracy_score(y_test, y_pred)
        print(f"\nModel Accuracy: {accuracy:.2%}")
        print("\nClassification Report:")
        print(classification_report(y_test, y_pred))
    
    # Save model
    print(f"\nSaving model to {MODEL_PATH}...")
    with open(MODEL_PATH, 'wb') as f:
        pickle.dump(model, f)
    
    # Also save feature columns for prediction
    feature_info = {
        'feature_cols': feature_cols,
        'model': model
    }
    with open(MODEL_PATH, 'wb') as f:
        pickle.dump(feature_info, f)
    
    print("Model training complete!")

if __name__ == "__main__":
    train_model()


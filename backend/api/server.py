from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
import pickle
import os
from typing import List, Dict, Optional
from utils.db import get_all_locations, get_latest_by_location, get_history

app = FastAPI(title="Network Stability Predictor API")

# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Try synthetic model first, fallback to old model
SYNTHETIC_MODEL_PATH = os.path.join(os.path.dirname(__file__), '..', 'model', 'synthetic_model.pkl')
MODEL_PATH = os.path.join(os.path.dirname(__file__), '..', 'model', 'model.pkl')

def load_model():
    """Load the trained model"""
    # Try synthetic model first
    model_path = SYNTHETIC_MODEL_PATH if os.path.exists(SYNTHETIC_MODEL_PATH) else MODEL_PATH
    
    if not os.path.exists(model_path):
        return None
    
    try:
        with open(model_path, 'rb') as f:
            model_data = pickle.load(f)
        
        # Handle synthetic model format (dict with model, scaler, features)
        if isinstance(model_data, dict):
            model = model_data.get('model')
            scaler = model_data.get('scaler')
            feature_cols = model_data.get('features', [])
            return model, scaler, feature_cols, model_path == SYNTHETIC_MODEL_PATH
        else:
            # Old format (just model)
            feature_cols = [
                'latency', 'jitter', 'packet_loss', 'download', 'upload', 'hops',
                'temp', 'humidity', 'wind', 'rain', 'pressure', 'clouds'
            ]
            return model_data, None, feature_cols, False
    except Exception as e:
        print(f"Error loading model: {e}")
        return None

def predict_stability(data: Dict) -> int:
    """Predict stability for given data
    Returns: 0 for stable, 1 for unstable (server convention)
    """
    model_data = load_model()
    if model_data is None:
        # Default prediction based on rules
        if (data.get('latency', 0) > 150 or 
            data.get('packet_loss', 0) > 2 or 
            data.get('download', 0) < 5):
            return 1  # unstable
        return 0  # stable
    
    model, scaler, feature_cols, is_synthetic = model_data
    
    # Prepare features in correct order
    import pandas as pd
    import numpy as np
    features = pd.DataFrame([{
        col: data.get(col, 0) for col in feature_cols
    }])
    
    # Fill missing values
    features = features.fillna(0)
    
    try:
        # Apply scaler if available (synthetic model)
        if scaler is not None:
            features_scaled = scaler.transform(features)
        else:
            features_scaled = features.values
        
        prediction = model.predict(features_scaled)[0]
        
        # Synthetic model: 1 = stable, 0 = unstable
        # Server convention: 0 = stable, 1 = unstable
        if is_synthetic:
            # Invert: if model says 1 (stable), return 0; if 0 (unstable), return 1
            return 1 - int(prediction)
        else:
            # Old model format - assume same convention as server
            return int(prediction)
    except Exception as e:
        print(f"Prediction error: {e}")
        # Fallback to rule-based
        if (data.get('latency', 0) > 150 or 
            data.get('packet_loss', 0) > 2 or 
            data.get('download', 0) < 5):
            return 1  # unstable
        return 0  # stable

def check_alert(data: Dict) -> bool:
    """Check if alert should be triggered"""
    predicted_unstable = predict_stability(data) == 1
    high_packet_loss = data.get('packet_loss', 0) > 5
    high_latency = data.get('latency', 0) > 200
    weather_alert = data.get('weather_alert', 0) == 1
    
    return predicted_unstable or high_packet_loss or high_latency or weather_alert

def calculate_severity(data: Dict) -> str:
    """Calculate severity level based on network metrics
    Returns: 'low', 'medium', or 'high'
    """
    latency = data.get('latency', 0)
    packet_loss = data.get('packet_loss', 0)
    download = data.get('download', 0)
    jitter = data.get('jitter', 0)
    weather_alert = data.get('weather_alert', 0) == 1
    
    # High severity: Critical issues
    if (latency > 200 or 
        packet_loss > 5 or 
        (download > 0 and download < 2) or 
        jitter > 50 or 
        weather_alert):
        return 'high'
    
    # Medium severity: Moderate issues
    if (latency > 150 or 
        packet_loss > 2 or 
        (download > 0 and download < 5) or 
        jitter > 30):
        return 'medium'
    
    # Low severity: Minor issues or stable
    if (latency > 100 or 
        packet_loss > 1 or 
        (download > 0 and download < 10) or 
        jitter > 20):
        return 'low'
    
    # No issues - stable network
    return 'low'

@app.get("/")
def root():
    return {"message": "Network Stability Predictor API"}

@app.get("/locations")
def get_locations():
    """Get all locations with their latest metrics and predictions"""
    locations = get_all_locations()
    
    result = []
    for loc in locations:
        # Extract metrics and weather
        metrics = {
            "latency": loc.get('latency'),
            "jitter": loc.get('jitter'),
            "packet_loss": loc.get('packet_loss'),
            "download": loc.get('download'),
            "upload": loc.get('upload'),
            "hops": loc.get('hops')
        }
        
        weather = {
            "temp": loc.get('temp'),
            "humidity": loc.get('humidity'),
            "wind": loc.get('wind'),
            "rain": loc.get('rain'),
            "pressure": loc.get('pressure'),
            "clouds": loc.get('clouds'),
            "weather_alert": loc.get('weather_alert')
        }
        
        # Predict status
        status = "stable" if predict_stability(loc) == 0 else "unstable"
        alert = check_alert(loc)
        severity = calculate_severity(loc)
        
        result.append({
            "location_id": loc.get('location_id'),
            "latitude": loc.get('latitude'),
            "longitude": loc.get('longitude'),
            "timestamp": loc.get('timestamp'),
            "status": status,
            "alert": alert,
            "severity": severity,
            "metrics": metrics,
            "weather": weather
        })
    
    return result

@app.get("/predict")
def get_prediction(location_id: str = Query(..., description="Location ID")):
    """Get prediction for a specific location"""
    latest = get_latest_by_location(location_id)
    
    if not latest:
        return {"error": f"Location {location_id} not found"}
    
    # Extract metrics and weather
    metrics = {
        "latency": latest.get('latency'),
        "jitter": latest.get('jitter'),
        "packet_loss": latest.get('packet_loss'),
        "download": latest.get('download'),
        "upload": latest.get('upload'),
        "hops": latest.get('hops')
    }
    
    weather = {
        "temp": latest.get('temp'),
        "humidity": latest.get('humidity'),
        "wind": latest.get('wind'),
        "rain": latest.get('rain'),
        "pressure": latest.get('pressure'),
        "clouds": latest.get('clouds'),
        "weather_alert": latest.get('weather_alert')
    }
    
    # Predict
    status = "stable" if predict_stability(latest) == 0 else "unstable"
    alert = check_alert(latest)
    severity = calculate_severity(latest)
    
    return {
        "location_id": location_id,
        "status": status,
        "alert": alert,
        "severity": severity,
        "metrics": metrics,
        "weather": weather,
        "timestamp": latest.get('timestamp')
    }

@app.get("/history")
def get_location_history(
    location_id: str = Query(..., description="Location ID"),
    last_hours: int = Query(24, description="Number of hours of history")
):
    """Get historical data for a location"""
    history = get_history(location_id, last_hours)
    
    return {
        "location_id": location_id,
        "data": history
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)


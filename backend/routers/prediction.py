from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
from typing import List, Optional
import pandas as pd
import folium
import io
import random
import sys
import os

# Add parent directory to path to allow importing utils
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from utils import get_crime_data

router = APIRouter()

class PredictionRequest(BaseModel):
    lat: float
    lon: float
    timestamp: str
    crime_type: Optional[str] = None

class PredictionResponse(BaseModel):
    risk_score: float
    risk_level: str
    confidence: float

@router.post("/ml/predict", response_model=PredictionResponse)
def predict_risk(request: PredictionRequest):
    # Mock prediction logic (replace with actual model inference)
    # 1. Find nearest historical crimes
    df = get_crime_data()
    if df is None:
        return {"risk_score": 0, "risk_level": "Low", "confidence": 0}
        
    # Simple distance-based risk (very naive)
    df['dist'] = ((df['latitude'] - request.lat)**2 + (df['longitude'] - request.lon)**2)**0.5
    nearby = df[df['dist'] < 0.01] # approx 1km
    
    base_risk = 3.0
    if not nearby.empty:
        avg_severity = nearby['severity_score'].mean()
        count_factor = min(len(nearby) * 0.1, 5.0)
        base_risk = avg_severity + count_factor
    
    # Add randomness for "prediction"
    predicted_risk = min(max(base_risk + random.uniform(-1, 2), 1), 10)
    
    level = "Low"
    if predicted_risk >= 8: level = "High"
    elif predicted_risk >= 5: level = "Medium"
    
    return {
        "risk_score": round(predicted_risk, 2),
        "risk_level": level,
        "confidence": round(random.uniform(0.7, 0.95), 2)
    }

@router.get("/ml/forecast")
def get_forecast(lat: float, lon: float, crime_type: str = None):
    # Return 24h forecast
    forecast = []
    base_risk = 5.0 # default
    
    # Try to get meaningful base risk from nearby
    df = get_crime_data()
    if df is not None:
        df['dist'] = ((df['latitude'] - lat)**2 + (df['longitude'] - lon)**2)**0.5
        nearby = df[df['dist'] < 0.02]
        if not nearby.empty:
            base_risk = nearby['severity_score'].mean()

    from datetime import datetime
    start_hour = datetime.now().hour
    
    for i in range(24):
        h = (start_hour + i) % 24
        
        # Risk varies by time of day (higher at night)
        time_factor = 1.0
        if 22 <= h or h <= 4: time_factor = 1.3
        elif 10 <= h <= 16: time_factor = 0.8
        
        risk = min(base_risk * time_factor + random.uniform(-0.5, 0.5), 10)
        risk = max(risk, 1)
        
        forecast.append({
            "hour": f"{h:02d}:00",
            "risk_score": round(risk, 2),
            "risk_level": "High" if risk >= 8 else "Medium" if risk >= 5 else "Low"
        })
    return forecast

@router.get("/api/prediction-map", response_class=HTMLResponse)
def get_prediction_map(city: str = None, hours: int = 24):
    # Visualizes predicted risks. 
    # For demo, we take existing hotspots and "project" them
    df = get_crime_data()
    
    start_coords = [20.5937, 78.9629]
    zoom_start = 5

    if df is not None:
        if city and city.lower() != "all cities":
            df = df[df['city'].str.lower() == city.lower()]
            valid = df[['latitude', 'longitude']].dropna()
            if not valid.empty:
                start_coords = [valid['latitude'].mean(), valid['longitude'].mean()]
                zoom_start = 12

    m = folium.Map(location=start_coords, zoom_start=zoom_start, tiles="cartodb positron", zoom_control=False)
    
    from utils import add_zoom_control
    add_zoom_control(m)

    if df is not None:
        # Aggregate to find hotspots -> then predict on them
        # We simulate "future" hotspots by taking top current ones and jittering
        # Or just show current high risk areas as "Predicted High Risk"
        
        # Adjust sample size based on time window (fewer dots for shorter time)
        # 6h -> ~15, 12h -> ~30, 24h -> ~50
        sample_size = min(int(hours * 2), 50) 
        
        # Taking top high severity events
        high_risk = df[df['severity_score'] > 5].sample(n=min(sample_size, len(df)))
        
        for _, row in high_risk.iterrows():
            try:
                lat = row['latitude']
                lon = row['longitude']
                area = row.get('area', 'Unknown')
                
                # Mock prediction
                pred_risk = min(row['severity_score'] + random.uniform(0, 2), 10)
                
                color = "#fb8500" # Orange
                if pred_risk >= 8: color = "#d90429" # Red
                
                radius = 5 + (pred_risk * 2)
                
                popup_text = f"""
                <div style="font-family: sans-serif; width: 150px;">
                    <b>Predicted Hotspot</b><br>
                    Area: {area}<br>
                    Pred. Risk: {pred_risk:.2f}<br>
                    Confidence: 85%
                </div>
                """
                
                folium.CircleMarker(
                    location=[lat, lon],
                    radius=radius,
                    popup=folium.Popup(popup_text, max_width=200),
                    color=color,
                    fill=True,
                    fill_color=color,
                    fill_opacity=0.6
                ).add_to(m)
            except:
                continue
                
    maps_html = io.BytesIO()
    m.save(maps_html, close_file=False)
    return maps_html.getvalue().decode()

@router.get("/ml/top-predictions")
def get_top_predictions(city: str = None, hours: int = 24):
    # Returns list of high risk predictions for the UI
    df = get_crime_data()
    if df is None: return []
    
    if city and city.lower() != "all cities":
        df = df[df['city'].str.lower() == city.lower()]
        
    # Get high severity areas
    # We need lat/lon too, so group by area/crime and take first lat/lon found
    hotspots = df.groupby(['area', 'crime_type']).agg({
        'severity_score': 'max',
        'latitude': 'first',
        'longitude': 'first'
    }).reset_index()
    top = hotspots.sort_values('severity_score', ascending=False).head(5)
    
    from datetime import datetime, timedelta
    current_hour = datetime.now().hour
    
    predictions = []
    for i, row in top.iterrows():
        # Mocking future prediction details within the requested timeWindow
        prob = min(int(row['severity_score'] * 10) + random.randint(-5, 5), 98)
        
        # Calculate random start time within next 'hours'
        start_offset = random.randint(0, max(0, hours - 3)) 
        start_h = (current_hour + start_offset) % 24
        end_h = (start_h + 3) % 24 # 3 hour window
        
        predictions.append({
            "id": i,
            "area": row['area'],
            "crimeType": row['crime_type'],
            "lat": row['latitude'],
            "lon": row['longitude'],
            "probability": prob,
            "timeWindow": f"{start_h}:00 - {end_h}:00",
            "confidence": "High" if prob > 80 else "Medium",
            "factors": ["Historical pattern", "Seasonality", "Recent spikes"]
        })
        
    return predictions

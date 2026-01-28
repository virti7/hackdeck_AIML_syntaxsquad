# routers/accidents.py
from fastapi import APIRouter
from fastapi.responses import HTMLResponse
import pandas as pd
import folium
from utils import CITIES, generate_coords

router = APIRouter()

@router.get("/accidents/map")
def get_accident_map():
    df = load_accident_data()
    
    # Return sample for map
    response = df[[
        "latitude",
        "longitude",
        "city",
        "risk_level"
    ]].sample(min(6000, len(df)), random_state=42)

    return response.to_dict(orient="records")


@router.get("/accidents/map-html", response_class=HTMLResponse)
def get_accident_map_html(city: str = None, risk: str = None):
    df = load_accident_data()
    
    # Filter by City
    if city and city.lower() != "all cities":
        df = df[df["city"].str.lower() == city.lower()]
        
    # Filter by Risk
    if risk and risk.lower() != "all":
        df = df[df["risk_level"].str.lower() == risk.lower()]

    # Center map
    if not df.empty:
        start_coords = [df["latitude"].mean(), df["longitude"].mean()]
        zoom = 12 if city and city.lower() != "all cities" else 5
    else:
        start_coords = [20.5937, 78.9629] # India center
        zoom = 5

    m = folium.Map(location=start_coords, zoom_start=zoom, tiles="cartodb positron", zoom_control=False)
    
    from utils import add_zoom_control
    add_zoom_control(m)

    # Plot points (limit to avoid performance issues if too many)
    plot_df = df.sample(min(2000, len(df)), random_state=42) if len(df) > 2000 else df
    
    for _, row in plot_df.iterrows():
        color = "#eab308" # yellow (Medium)
        if row["risk_level"] == "HIGH":
            color = "#dc2626" # red
        elif row["risk_level"] == "LOW":
            color = "#22c55e" # green
            
        folium.CircleMarker(
            location=[row["latitude"], row["longitude"]],
            radius=5,
            color=color,
            fill=True,
            fill_opacity=0.7,
            popup=f"{row['city']}<br>Risk: {row['risk_level']}"
        ).add_to(m)

    import io
    buf = io.BytesIO()
    m.save(buf, close_file=False)
    return buf.getvalue().decode()


@router.get("/accidents/analytics")
def get_accident_analytics(city: str = None):
    df = load_accident_data()
    
    # Filter if specific city requested
    if city and city.lower() != "all cities":
        df = df[df['city'].str.lower() == city.lower()]
    
    # 1. Group by rounded coordinates to simulate "junctions"
    # Rounding to ~1km precision (2 decimal places approx similar to city block/junction)
    df["lat_round"] = df["latitude"].round(3)
    df["lon_round"] = df["longitude"].round(3)
    
    # Count accidents per location
    grouped = df.groupby(["lat_round", "lon_round", "city"]).size().reset_index(name="accident_count")
    
    results_df = pd.DataFrame()
    
    # Logic: If specific city, take top 20. If all cities, take top 2 per city to ensure coverage.
    if city and city.lower() != "all cities":
        results_df = grouped.sort_values("accident_count", ascending=False).head(20)
    else:
        # Take top 2 from each city
        results_df = grouped.sort_values("accident_count", ascending=False).groupby("city").head(2).reset_index(drop=True)
        # If too many, limit
        if len(results_df) > 100:
            results_df = results_df.head(100)
    
    results = []
    import random
    
    common_causes = ["Speeding", "Distracted Driving", "Weather Conditions", "Signal Failure", "Pedestrian Crossing"]
    recommendations = ["Increase Police Patrol", "Install Traffic Camera", "Improve Street Lighting", "Redesign Junction", "Add Speed Bumps"]
    
    for i, row in results_df.iterrows():
        # Get subset for this location to determine severity
        loc_df = df[
            (df["lat_round"] == row["lat_round"]) & 
            (df["lon_round"] == row["lon_round"])
        ]
        
        # Determine severity based on high risk proportion
        # Safety check for empty df
        if len(loc_df) == 0:
            severity = "Medium"
            time_pattern = "Random"
        else:
            high_risk_count = len(loc_df[loc_df["risk_level"] == "HIGH"])
            total = row["accident_count"]
            
            severity = "Medium"
            if total > 0:
                if high_risk_count / total > 0.3:
                    severity = "High"
                elif high_risk_count / total < 0.1:
                    severity = "Low"
            
            # Synthesize time pattern
            peak_hour = loc_df["hour"].mode()
            if not peak_hour.empty:
                ph = int(peak_hour.iloc[0])
                time_pattern = f"{ph}:00 - {ph+1}:00"
            else:
                time_pattern = "Random Intervals"
            
        # Synthesize missing fields
        cause = random.choice(common_causes)
        rec = random.choice(recommendations)

        results.append({
            "id": i,
            "location": f"{row['city']} - Lat: {row['lat_round']}, Lon: {row['lon_round']}",
            "accidentCount": int(row["accident_count"]),
            "severity": severity,
            "commonCause": cause,
            "timePattern": time_pattern,
            "recommendation": rec
        })
        
    return results


# --- Helper ---
_cached_df = None

def load_accident_data():
    global _cached_df
    if _cached_df is not None:
        print("Using in-memory cached accident data")
        return _cached_df
        
    print("Loading accident data...")
    # Load Main CSV
    try:
        df = pd.read_csv("AccidentsBig.csv", low_memory=False)
    except Exception as e:
        print(f"Error loading AccidentsBig.csv: {e}")
        return pd.DataFrame()

    # Clean geo data
    df = df.dropna(subset=["latitude", "longitude"])

    # Time features
    df["Time"] = pd.to_datetime(df["Time"], format="%H:%M", errors="coerce")
    df["hour"] = df["Time"].dt.hour

    # Label real data
    df["city"] = "Mumbai"
    df["is_synthetic"] = False
    
    # --- Synthetic Data Management ---
    SYNTH_CACHE_FILE = "synthetic_accidents_cache.csv"
    
    import os
    if os.path.exists(SYNTH_CACHE_FILE):
        print("Loading synthetic data from disk cache...")
        try:
            df_syn = pd.read_csv(SYNTH_CACHE_FILE)
            # Ensure time format is compatible if needed, though we just need it for logic
        except Exception as e:
            print(f"Corrupt cache file, regenerating: {e}")
            df_syn = None
    else:
        df_syn = None

    if df_syn is None:
        print(f"Generating synthetic data for {len(CITIES)} cities (First Run)...")
        synthetic_all = []
        
        for city, (lat_min, lat_max, lon_min, lon_max) in CITIES.items():
            # Optimization: Use fixed count
            n = 150 
            if not df.empty:
                sample = df.sample(n, replace=True).copy()
            else:
                # Fallback if main CSV is empty
                sample = pd.DataFrame([{
                    "Accident_Severity": 3, "Number_of_Casualties": 1, "hour": 12 
                }] * n)

            lat, lon = generate_coords(lat_min, lat_max, lon_min, lon_max, n)
            sample["latitude"] = lat
            sample["longitude"] = lon
            sample["city"] = city
            sample["is_synthetic"] = True
            
            synthetic_all.append(sample)
        
        df_syn = pd.concat(synthetic_all, ignore_index=True)
        # Save to disk
        try:
            df_syn.to_csv(SYNTH_CACHE_FILE, index=False)
            print("Saved synthetic data to disk cache.")
        except Exception as e:
            print(f"Failed to save cache: {e}")

    # Merge
    if not df_syn.empty:
        df_all = pd.concat([df, df_syn], ignore_index=True)
    else:
        df_all = df

    # Risk logic
    def risk_level(row):
        # Handle synthetic data which might have preserved these columns or real data
        sev = row.get("Accident_Severity", 3)
        cas = row.get("Number_of_Casualties", 0)
        
        if sev == 3 or cas >= 2:
            return "HIGH"
        elif sev == 2:
            return "MEDIUM"
        return "LOW"

    df_all["risk_level"] = df_all.apply(risk_level, axis=1)
    
    _cached_df = df_all
    return _cached_df

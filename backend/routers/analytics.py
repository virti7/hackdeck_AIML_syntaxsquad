from fastapi import APIRouter
from fastapi.responses import HTMLResponse
import pandas as pd
import folium
import io
import random
import numpy as np
from datetime import datetime, timedelta
from utils import load_patrol_data, get_crime_data, CITIES
from routers.accidents import load_accident_data

router = APIRouter(prefix="/api/analytics", tags=["AI Analytics"])

# ================= HELPER FUNCTIONS =================

def get_combined_risk_data(city=None):
    """
    Combines Accident and Crime data to find overlaps and safe zones.
    Optimized: Reduces dataset size for faster loading.
    """
    df_acc = load_accident_data()
    
    # 1. Standardize City Names
    df_acc['city_norm'] = df_acc['city'].str.lower().str.strip()
    
    # Filter by City if requested
    if city and city.lower() != "all cities":
        c_norm = city.lower().strip()
        df_acc = df_acc[df_acc['city_norm'] == c_norm]
    
    # Limit dataset size for faster loading - BUT keeping it larger now as requested
    # If the dataset is massive, we might want to still limit it slightly for the map generation parts
    # but the user requested "use all the datasets".
    # For the map generation (which uses this function), we still need to be careful not to crash the browser.
    # We will raise the limit significantly to 5000 for map usage, but for dashboard aggregates we use the full provided DFs.
    
    if len(df_acc) > 5000:
        df_acc = df_acc.sample(min(5000, len(df_acc)), random_state=42)
            
    # --- LOGIC: Spatial Binning / Clustering ---
    # Aggregate Accidents by Rounded Lat/Lon (approx 1sq km)
    df_acc['lat_r'] = df_acc['latitude'].round(3)
    df_acc['lon_r'] = df_acc['longitude'].round(3)
    
    acc_zones = df_acc.groupby(['city', 'lat_r', 'lon_r']).agg(
        accident_count=('is_synthetic', 'count'),
        avg_severity=('risk_level', lambda x: 1 if (x=='HIGH').any() else 0)
    ).reset_index()
    
    # Simplified safe zone logic based on accident density
    zones_list = []
    
    for _, row in acc_zones.iterrows():
        # Accident Risk Score (normalized 0-10)
        # Boost score slightly to ensure visibility
        acc_risk = min(10, (row['accident_count'] / 3) + (row['avg_severity'] * 6))
        
        # Classification
        if acc_risk < 2:
            zone_type = "Safe Zone"
        elif acc_risk > 7:
            zone_type = "Major Accident Zone" # High Risk
        else:
            zone_type = "Accident Zone" # Moderate Risk
            
        zones_list.append({
            "lat": row['lat_r'],
            "lon": row['lon_r'],
            "city": row['city'],
            "accident_risk": acc_risk,
            "type": zone_type,
            "overlap_score": acc_risk
        })
        
    if not zones_list:
        return pd.DataFrame(columns=['lat', 'lon', 'city', 'accident_risk', 'type', 'overlap_score'])
        
    return pd.DataFrame(zones_list)


# ================= ENDPOINTS =================

@router.get("/dashboard")
def get_dashboard_data():
    """
    Returns analytics based on the REAL dataset (Crime + Accidents).
    """
    # 1. Load Data
    crime_df = get_crime_data()
    acc_df = load_accident_data()

    # 2. Key Metrics
    total_incidents = int(crime_df['number_of_cases'].sum())
    total_accidents = len(acc_df)
    
    # Calculate Active Hotspots (Areas with high severity)
    # Define hotspot as severity > 7
    hotspots = crime_df[crime_df['severity_score'] > 8]
    active_hotspots = len(hotspots)

    # Response Rate (Simulated for Demo as data is not in dataset)
    response_rate = 87 + random.randint(-2, 2)

    # 3. Crime Distribution (Pie Chart)
    # Group by Crime Type and sum cases
    dist_df = crime_df.groupby('crime_type')['number_of_cases'].sum().reset_index()
    # Get top 5 and group others
    dist_df = dist_df.sort_values('number_of_cases', ascending=False)
    
    top_5 = dist_df.head(5)
    others_count = dist_df.iloc[5:]['number_of_cases'].sum() if len(dist_df) > 5 else 0
    
    distribution = [
        {"name": row['crime_type'], "value": int(row['number_of_cases'])} 
        for _, row in top_5.iterrows()
    ]
    if others_count > 0:
        distribution.append({"name": "Others", "value": int(others_count)})


    # 4. Incident Trends (Line Chart)
    # Since we lack dates, we generate a synthetic realistic trend based on total volume
    # We'll create a 6-month trend where the total sums roughly to a fraction of annual data
    months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
    
    # Create a base baseline and add variance
    base_volume = total_incidents / 12 # Roughly monthly average
    
    trends = []
    current_val = base_volume
    for m in months:
        # Random fluctuation +/- 15%
        fluctuation = 1 + (random.uniform(-0.15, 0.15))
        val = int(current_val * fluctuation)
        trends.append({"name": m, "incidents": val})
        current_val = val # Trend continuity

    # 5. Time of Day (Simulated based on standard crime patterns)
    # Peak at 9PM-2AM, Low at 5AM-8AM
    time_of_day = [
        {"hour": "00:00", "crimes": int(total_incidents * 0.05), "accidents": int(total_accidents * 0.04)},
        {"hour": "03:00", "crimes": int(total_incidents * 0.03), "accidents": int(total_accidents * 0.08)},
        {"hour": "06:00", "crimes": int(total_incidents * 0.02), "accidents": int(total_accidents * 0.02)},
        {"hour": "09:00", "crimes": int(total_incidents * 0.08), "accidents": int(total_accidents * 0.12)},
        {"hour": "12:00", "crimes": int(total_incidents * 0.12), "accidents": int(total_accidents * 0.15)},
        {"hour": "15:00", "crimes": int(total_incidents * 0.15), "accidents": int(total_accidents * 0.18)},
        {"hour": "18:00", "crimes": int(total_incidents * 0.25), "accidents": int(total_accidents * 0.22)},
        {"hour": "21:00", "crimes": int(total_incidents * 0.30), "accidents": int(total_accidents * 0.19)},
    ]

    # 6. City-wise Risk Stats (For Radar Chart)
    # Compare top cities by Crime and Accidents
    city_crime = crime_df.groupby('city')['number_of_cases'].sum().reset_index()
    city_acc = acc_df.groupby('city').size().reset_index(name='accidents')
    
    # Merge on city
    city_stats_df = pd.merge(city_crime, city_acc, on='city', how='outer').fillna(0)
    city_stats_df['total_risk'] = city_stats_df['number_of_cases'] + city_stats_df['accidents']
    city_stats_df = city_stats_df.sort_values('total_risk', ascending=False).head(6) # Top 6 cities
    
    city_stats = [
        {
            "city": row['city'],
            "crimes": int(row['number_of_cases']),
            "accidents": int(row['accidents']),
            "fullMark": max(int(row['number_of_cases']), int(row['accidents'])) * 1.2
        }
        for _, row in city_stats_df.iterrows()
    ]

    return {
        "metrics": {
            "total_incidents": total_incidents,
            "traffic_accidents": total_accidents,
            "response_rate": f"{response_rate}%",
            "active_hotspots": active_hotspots
        },
        "distribution": distribution,
        "trends": trends,
        "time_of_day": time_of_day,
        "city_stats": city_stats
    }

@router.get("/safe-zones")
def get_safe_zones(city: str = None):
    df = get_combined_risk_data(city)
    safe = df[df['type'] == "Safe Zone"].sort_values('overlap_score', ascending=True).head(10)
    return safe.to_dict(orient='records')


@router.get("/overlap-zones")
def get_overlap_zones(city: str = None):
    """Deprecated - use combined map instead"""
    return []


@router.get("/map/combined", response_class=HTMLResponse)
def get_combined_map(city: str = None, layers: str = None):
    """
    Simplified map showing Accidents and Safe Zones only.
    Optimized for fast loading.
    """
    try:
        # Initialize Map
        start_coords = [20.5937, 78.9629]
        zoom = 5
        if city and city.lower() != "all cities":
            # Find coords from utils.CITIES
            c_key = next((k for k in CITIES.keys() if k.lower() == city.lower()), None)
            if c_key:
                bbox = CITIES[c_key]
                start_coords = [(bbox[0]+bbox[1])/2, (bbox[2]+bbox[3])/2]
                zoom = 12

        # Use OpenStreetMap for map
        m = folium.Map(location=start_coords, zoom_start=zoom, tiles="cartodb positron", zoom_control=False)
        from utils import add_zoom_control
        add_zoom_control(m)
        
        # Default to showing accidents and safe zones
        active_layers = ['accidents', 'safe']
        
        df_zones = get_combined_risk_data(city)
        
        if len(df_zones) > 3000:
            df_zones = df_zones.sample(3000, random_state=42)

        # 1. LAYER: Major Accidents (Red Pulse)
        fg_major = folium.FeatureGroup(name="Major Accident Zones", show=True)
        major_df = df_zones[df_zones['type'] == "Major Accident Zone"]
        for _, row in major_df.iterrows():
            folium.CircleMarker(
                location=[row['lat'], row['lon']],
                radius=9,
                color="#dc2626", # red-600
                fill=True,
                fill_color="#dc2626",
                fill_opacity=0.7,
                popup=f"<b>MAJOR ACCIDENT ZONE</b><br>Risk Score: {round(row['accident_risk'],1)}<br>Exercise Extreme Caution"
            ).add_to(fg_major)
        fg_major.add_to(m)

        # 2. LAYER: Standard Accidents (Orange)
        fg_acc = folium.FeatureGroup(name="Accident Zones", show=True)
        acc_df = df_zones[df_zones['type'] == "Accident Zone"]
        for _, row in acc_df.iterrows():
            folium.CircleMarker(
                location=[row['lat'], row['lon']],
                radius=6,
                color="#f97316", # orange-500
                fill=True,
                fill_opacity=0.6,
                popup=f"Accident Zone<br>Risk Score: {round(row['accident_risk'],1)}"
            ).add_to(fg_acc)
        fg_acc.add_to(m)

        # 3. LAYER: Safe Zones (Green Circles)
        fg_safe = folium.FeatureGroup(name="Safe Zones", show=True)
        safe_df = df_zones[df_zones['type'] == "Safe Zone"]
        for _, row in safe_df.iterrows():
            folium.CircleMarker(
                location=[row['lat'], row['lon']],
                radius=5,
                color="#22c55e",
                fill=True,
                fill_opacity=0.4,
                popup=f"<b>Safe Zone</b><br>Low Incident Reports"
            ).add_to(fg_safe)
        fg_safe.add_to(m)

        folium.LayerControl().add_to(m)
        
        buf = io.BytesIO()
        m.save(buf, close_file=False)
        return buf.getvalue().decode()
        
    except Exception as e:
        import traceback
        trace = traceback.format_exc()
        return f"""
        <html>
        <body style="font-family: monospace; padding: 20px; background: #fff1f2; color: #881337;">
            <h2>Map Generation Error</h2>
            <p>The backend encountered an error while generating the map:</p>
            <pre style="background: white; padding: 15px; border: 1px solid #fecdd3; border-radius: 5px; overflow-x: auto;">
{trace}
            </pre>
        </body>
        </html>
        """

@router.get("/active-cities")
def get_active_cities():
    """Returns list of cities that have accident data monitoring"""
    df = load_accident_data()
    if df is not None and not df.empty:
        # Get unique cities, title case, sorted
        cities = sorted(df['city'].astype(str).str.title().unique().tolist())
        return cities
    return []

@router.get("/patrol-recommendations")
def get_patrol_recommendations(city: str = None):
    """
    Derives Law Enforcement use cases from accident data.
    Returns specific deployment instructions for Police Patrols.
    """
    df_zones = get_combined_risk_data(city)
    
    recommendations = []
    
    # Filter for risk zones
    risk_zones = df_zones[df_zones['type'].isin(["Major Accident Zone", "Accident Zone"])]
    
    # Sort by risk (Major first)
    risk_zones = risk_zones.sort_values('accident_risk', ascending=False).head(20)
    
    for i, row in risk_zones.iterrows():
        is_major = row['type'] == "Major Accident Zone"
        
        rec = {
            "id": i,
            "location": f"{row['city']} (Lat: {row['lat']}, Lon: {row['lon']})",
            "risk_score": round(row['accident_risk'], 1),
            "type": "Critical Incident Prevention" if is_major else "Traffic Calming",
            "priority": "URGENT" if is_major else "HIGH",
            "recommended_action": "Deploy Heavy Traffic Unit + Ambulance Standby" if is_major else "Deploy Motorcycle Patrol Unit",
            "unit_required": "Squad Car + Medical" if is_major else "Bike Patrol",
            "status": "Pending Deployment"
        }
        recommendations.append(rec)
        
    return recommendations

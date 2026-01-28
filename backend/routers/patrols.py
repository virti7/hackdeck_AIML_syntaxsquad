from fastapi import APIRouter, Query
from fastapi.responses import HTMLResponse
from utils import load_patrol_data
import folium
import io
import pandas as pd

router = APIRouter(prefix="/patrol", tags=["Police Patrol Deployment"])

df = load_patrol_data()


def classify_priority(score: float) -> str:
    # Lower thresholds to capture more high-risk zones
    if score >= 0.6:  # Was 0.75
        return "IMMEDIATE"
    elif score >= 0.4: # Was 0.5
        return "HIGH"
    return "ROUTINE"


@router.get("/deploy")
def get_patrol_deployment(top_k: int = Query(6, ge=3, le=15)):
    """
    Returns patrol deployment decisions for frontend map & dashboard
    """

    data = (
        df.groupby(['city', 'area'])
        .agg(
            patrol_risk_score=('patrol_risk_score', 'mean'),
            total_cases=('number_of_cases', 'sum'),
            avg_severity=('severity_score', 'mean'),
            latitude=('latitude', 'mean'),
            longitude=('longitude', 'mean'),
        )
        .reset_index()
        .sort_values('patrol_risk_score', ascending=False)
        .head(top_k)
    )

    results = []

    for _, row in data.iterrows():
        priority = classify_priority(row['patrol_risk_score'])

        results.append({
            "city": row["city"],
            "area": row["area"],
            "latitude": row["latitude"],
            "longitude": row["longitude"],
            "risk_score": round(row["patrol_risk_score"], 3),
            "priority": priority,
            "color": (
                "red" if priority == "IMMEDIATE"
                else "orange" if priority == "HIGH"
                else "green"
            ),
            "explanation": (
                "High crime risk and recurrence"
                if priority == "IMMEDIATE"
                else "Moderate risk requiring increased patrol"
                if priority == "HIGH"
                else "Routine monitoring sufficient"
            )
        })

    return {
        "count": len(results),
        "zones": results
    }


@router.get("/map", response_class=HTMLResponse)
def get_patrol_map(city: str = None):
    """
    Returns a Folium map for patrol deployment
    """
    df_patrol = load_patrol_data()
    
    start_coords = [20.5937, 78.9629]
    zoom = 5
    
    if df_patrol is not None and not df_patrol.empty:
        if city and city.lower() != "all cities":
            df_patrol = df_patrol[df_patrol['city'].str.lower() == city.lower()]
            if not df_patrol.empty:
                start_coords = [
                    df_patrol['latitude'].mean(),
                    df_patrol['longitude'].mean()
                ]
                zoom = 12

    m = folium.Map(location=start_coords, zoom_start=zoom, tiles="cartodb positron", zoom_control=False)
    
    from utils import add_zoom_control
    add_zoom_control(m)

    if df_patrol is not None and not df_patrol.empty:
        # Group similar to deploy endpoint
        data = (
            df_patrol.groupby(['city', 'area'])
            .agg(
                patrol_risk_score=('patrol_risk_score', 'mean'),
                latitude=('latitude', 'mean'),
                longitude=('longitude', 'mean'),
            )
            .reset_index()
        )

        for _, row in data.iterrows():
            score = row['patrol_risk_score']
            # Match thresholds with classify_priority
            color = "red" if score >= 0.6 else "orange" if score >= 0.4 else "green"
            
            folium.CircleMarker(
                location=[row['latitude'], row['longitude']],
                radius=8 + score * 10,
                color=color,
                fill=True,
                fill_opacity=0.6,
                popup=f"<b>{row['area']}</b><br>Risk Score: {round(score, 2)}"
            ).add_to(m)

    buf = io.BytesIO()
    m.save(buf, close_file=False)
    return buf.getvalue().decode()

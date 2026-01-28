from fastapi import APIRouter
from fastapi.responses import HTMLResponse
from utils import get_women_crime_data
import folium
import io
import pandas as pd

router = APIRouter(
    prefix="/api/women-safety",
    tags=["Women Safety"]
)

# Static coordinates (state centroids)
STATE_COORDS = {
    "delhi": [28.6139, 77.2090],
    "uttar pradesh": [26.8467, 80.9462],
    "maharashtra": [19.0760, 72.8777],
    "rajasthan": [26.9124, 75.7873],
    "madhya pradesh": [23.2599, 77.4126],
    "bihar": [25.5941, 85.1376],
    "west bengal": [22.5726, 88.3639],
    "karnataka": [12.9716, 77.5946],
    "tamil nadu": [13.0827, 80.2707]
}


@router.get("/risk-map")
def women_safety_risk_map():
    df = get_women_crime_data()

    grouped = (
        df.groupby(['state/ut', 'district'])
        .agg(
            avg_risk=('risk_index', 'mean'),
            total_cases=('total_crimes', 'sum')
        )
        .reset_index()
    )

    results = []

    for _, row in grouped.iterrows():
        state = row['state/ut'].lower()

        if state not in STATE_COORDS:
            continue

        risk = row['avg_risk']

        if risk >= 7:
            level = "HIGH"
            color = "red"
        elif risk >= 4:
            level = "MEDIUM"
            color = "orange"
        else:
            level = "LOW"
            color = "green"

        results.append({
            "state": row['state/ut'],
            "district": row['district'],
            "latitude": STATE_COORDS[state][0],
            "longitude": STATE_COORDS[state][1],
            "riskIndex": round(risk, 2),
            "riskLevel": level,
            "color": color,
            "totalCrimes": int(row['total_cases']),
            "explanation": f"{level} women safety risk due to {int(row['total_cases'])} reported crimes"
        })

    return results


@router.get("/risk-map-html", response_class=HTMLResponse)
def women_safety_risk_map_html():
    df = get_women_crime_data()

    # Center of India roughly
    m = folium.Map(location=[20.5937, 78.9629], zoom_start=5, tiles="cartodb positron", zoom_control=False)
    
    from utils import add_zoom_control
    add_zoom_control(m)

    grouped = (
        df.groupby(['state/ut', 'district'])
        .agg(
            avg_risk=('risk_index', 'mean'),
            total_cases=('total_crimes', 'sum')
        )
        .reset_index()
    )

    for _, row in grouped.iterrows():
        state = row['state/ut'].lower()
        if state not in STATE_COORDS:
            continue

        risk = row['avg_risk']
        color = "red" if risk >= 7 else "orange" if risk >= 4 else "green"
        
        popup_text = f"""
        <div style="font-family: sans-serif; width: 180px;">
            <h4 style="margin: 0 0 8px 0; border-bottom: 1px solid #ccc;">{row['district']}</h4>
            <span style="font-size: 12px; color: #666;">{row['state/ut']}</span><br>
            <b>Risk Index:</b> {round(risk, 2)}/10<br>
            <b>Total Crimes:</b> {int(row['total_cases'])}
        </div>
        """

        folium.CircleMarker(
            location=STATE_COORDS[state],
            radius=5 + (risk * 1.5),
            popup=folium.Popup(popup_text, max_width=250),
            color=color,
            fill=True,
            fill_color=color,
            fill_opacity=0.6,
            weight=1
        ).add_to(m)

    buf = io.BytesIO()
    m.save(buf, close_file=False)
    return buf.getvalue().decode()

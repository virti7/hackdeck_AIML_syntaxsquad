from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import numpy as np
from routers.prediction import router as prediction_router
app.include_router(prediction_router)
# --------------------------------------------------
# APP INIT
# --------------------------------------------------
app = FastAPI(title="SafeCity Crime Hotspot API")

# Allow React access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # restrict later in prod
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --------------------------------------------------
# LOAD DATA
# --------------------------------------------------
df = pd.read_csv("data/crime_police_analysis_CONCAT.csv")

df["number_of_cases"] = pd.to_numeric(df["number_of_cases"], errors="coerce").fillna(0)
df["latitude"] = pd.to_numeric(df["latitude"], errors="coerce")
df["longitude"] = pd.to_numeric(df["longitude"], errors="coerce")

df = df.dropna(subset=["city", "area", "crime_type", "latitude", "longitude"])

# --------------------------------------------------
# UTILS
# --------------------------------------------------
def calculate_risk(series):
    q1 = series.quantile(0.33)
    q2 = series.quantile(0.66)

    def risk(n):
        if n >= q2:
            return "High"
        elif n >= q1:
            return "Medium"
        return "Low"

    return series.apply(risk)

# --------------------------------------------------
# API: GET AVAILABLE CITIES
# --------------------------------------------------
@app.get("/cities")
def get_cities():
    return {"cities": sorted(df["city"].unique().tolist())}

# --------------------------------------------------
# API: GET CRIME TYPES
# --------------------------------------------------
@app.get("/crime-types")
def get_crime_types():
    return {"crime_types": sorted(df["crime_type"].unique().tolist())}

# --------------------------------------------------
# API: CRIME HOTSPOTS
# --------------------------------------------------
@app.get("/crime-hotspots")
def crime_hotspots(
    city: str = Query(...),
    crime_type: str = Query("All Crimes")
):
    data = df[df["city"] == city].copy()

    if crime_type != "All Crimes":
        data = data[data["crime_type"] == crime_type]

    # Area-wise aggregation
    area_stats = (
        data
        .groupby(
            ["area", "crime_type", "latitude", "longitude"],
            as_index=False
        )
        .agg(total_cases=("number_of_cases", "sum"))
    )

    if area_stats.empty:
        return {"hotspots": []}

    # Risk calculation
    area_stats["risk"] = calculate_risk(area_stats["total_cases"])
    area_stats["radius"] = (
        np.log1p(area_stats["total_cases"]) * 5
    ).clip(6, 18)

    # JSON output
    hotspots = []
    for _, r in area_stats.iterrows():
        hotspots.append({
            "area": r["area"],
            "crime_type": r["crime_type"],
            "total_cases": int(r["total_cases"]),
            "risk": r["risk"],
            "latitude": r["latitude"],
            "longitude": r["longitude"],
            "radius": float(r["radius"])
        })

    return {
        "city": city,
        "crime_type": crime_type,
        "hotspots": hotspots
    }

# --------------------------------------------------
# API: SUMMARY STATS (LEFT PANEL COUNTS)
# --------------------------------------------------
@app.get("/summary")
def summary(city: str):
    data = df[df["city"] == city]

    summary = (
        data
        .groupby("crime_type")
        .agg(total_cases=("number_of_cases", "sum"))
        .reset_index()
    )

    return summary.to_dict(orient="records")

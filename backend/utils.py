import pandas as pd
import os
import math

# Load CSV Data
CSV_PATH = os.path.join(os.path.dirname(__file__), "crime_police_analysis_CONCAT.csv")
_cached_crime_df = None

# Crime Severity Weights (1-10 scale basis)
CRIME_WEIGHTS = {
    'HOMICIDE': 10, 'KIDNAPPING': 10, 'SEXUAL ASSAULT': 10,
    'ARSON': 8, 'ASSAULT': 8, 'ROBBERY': 8, 'FIREARM OFFENSE': 8,
    'BURGLARY': 6, 'DOMESTIC VIOLENCE': 6, 'EXTORTION': 6, 'DRUG OFFENSE': 6,
    'FRAUD': 4, 'IDENTITY THEFT': 4, 'CYBERCRIME': 4, 'VEHICLE - STOLEN': 4, 
    'COUNTERFEITING': 4, 'ILLEGAL POSSESSION': 4,
    'THEFT': 3, 'SHOPLIFTING': 3, 'VANDALISM': 3,
    'TRAFFIC VIOLATION': 2, 'PUBLIC INTOXICATION': 2, 'HARASSMENT': 2
}

def calculate_severity(row):
    try:
        crime_type = str(row['crime_type']).strip().upper()
        cases = float(row['number_of_cases'])
        
        # Base weight from dictionary, default to 3 if unknown
        base_weight = CRIME_WEIGHTS.get(crime_type, 3)
        
        # Dynamic Formula: Base Weight + (Logarithmic scale of cases or simple multiplier)
        # Using simple multiplier for transparency: 
        # Severity = Base + (Cases * 0.05)
        # Cap at 10
        
        severity = base_weight + (cases * 0.05)
        return min(round(severity, 2), 10.0)
    except:
        return 5.0

def get_crime_data():
    global _cached_crime_df
    if '_cached_crime_df' in globals() and _cached_crime_df is not None:
         return _cached_crime_df

    # Load Real Data
    df_real = None
    if os.path.exists(CSV_PATH):
        try:
            df_real = pd.read_csv(CSV_PATH)
            # Basic Cleaning
            if not df_real.empty:
                if 'city' in df_real.columns:
                    df_real['city'] = df_real['city'].astype(str).str.strip().str.title()
                if 'crime_type' in df_real.columns:
                    df_real['crime_type'] = df_real['crime_type'].astype(str).str.strip().str.title()
                df_real['number_of_cases'] = pd.to_numeric(df_real['number_of_cases'], errors='coerce').fillna(0)
                df_real['severity_score'] = df_real.apply(calculate_severity, axis=1)
        except Exception as e:
            print(f"Error reading CSV: {e}")

    # --- Synthetic Data with Disk Cache ---
    SYNTH_CACHE = "synthetic_crime_cache.csv"
    df_syn = None
    
    if os.path.exists(SYNTH_CACHE):
        try:
            df_syn = pd.read_csv(SYNTH_CACHE)
        except:
            df_syn = None
            
    if df_syn is None:
        print("Generating synthetic crime data...")
        syn_list = []
        crime_types = list(CRIME_WEIGHTS.keys())
        
        for city, (lat_min, lat_max, lon_min, lon_max) in CITIES.items():
            # Skip if city already has substantial real data? 
            # For simplicity, we add synthetic data to ALL cities to ensure coverage and density
            
            n = 50 # Crimes per city
            lat, lon = generate_coords(lat_min, lat_max, lon_min, lon_max, n)
            
            for i in range(n):
                c_type = np.random.choice(crime_types)
                cases = np.random.randint(1, 5)
                # Calculate severity
                base = CRIME_WEIGHTS.get(c_type, 3)
                sev = min(base + (cases * 0.05), 10.0)
                
                syn_list.append({
                    "city": city,
                    "crime_type": c_type.title(),
                    "number_of_cases": cases,
                    "severity_score": sev,
                    "latitude": lat[i],
                    "longitude": lon[i],
                    "area": f"{city} Sector {np.random.randint(1,20)}",
                    "is_synthetic": True
                })
        
        df_syn = pd.DataFrame(syn_list)
        try:
            df_syn.to_csv(SYNTH_CACHE, index=False)
        except:
            pass

    # Merge
    if df_real is not None and not df_real.empty:
        if df_syn is not None and not df_syn.empty:
            df_final = pd.concat([df_real, df_syn], ignore_index=True)
        else:
            df_final = df_real
    else:
        df_final = df_syn

    _cached_crime_df = df_final
    return df_final

def load_patrol_data():
    # Primary path (as per user upload)
    path1 = os.path.join(os.path.dirname(__file__), "routers", "crime_police_patrol_ready.csv")
    # Secondary path (from patrols.py original code)
    path2 = os.path.join(os.path.dirname(__file__), "models", "crime_police_patrol_ready.csv")
    
    path = path1 if os.path.exists(path1) else path2 if os.path.exists(path2) else None
    
    if path and os.path.exists(path):
        try:
            df = pd.read_csv(path)
            # Ensure numeric coords
            if 'latitude' in df.columns and 'longitude' in df.columns:
                df['latitude'] = pd.to_numeric(df['latitude'], errors='coerce')
                df['longitude'] = pd.to_numeric(df['longitude'], errors='coerce')
                df = df.dropna(subset=['latitude', 'longitude'])
            return df
        except Exception as e:
            print(f"Error loading patrol data from {path}: {e}")
            
    # Fallback to main crime data if specific patrol data is missing
    print("Patrol data file missing, falling back to main crime data.")
    df = get_crime_data()
    if df is not None:
        # If it doesn't have patrol_risk_score, we can use severity_score as a proxy
        if 'patrol_risk_score' not in df.columns and 'severity_score' in df.columns:
            df['patrol_risk_score'] = df['severity_score'] / 10.0 # Normalize to 0-1
        elif 'patrol_risk_score' not in df.columns:
            df['patrol_risk_score'] = 0.5 # Default
            
    return df

def get_women_crime_data():
    path = os.path.join(os.path.dirname(__file__), "crimes_against_women_2001-2014.csv")
    if not os.path.exists(path):
        # Try models folder as fallback
        path = os.path.join(os.path.dirname(__file__), "models", "crimes_against_women_2001-2014.csv")
        
    df = pd.read_csv(path)

    # Clean columns
    df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")

    # Remove unnamed columns
    df = df.loc[:, ~df.columns.str.contains("^unnamed", case=False)]

    crime_cols = [
        'rape',
        'kidnapping_and_abduction',
        'dowry_deaths',
        'assault_on_women_with_intent_to_outrage_her_modesty',
        'insult_to_modesty_of_women',
        'cruelty_by_husband_or_his_relatives',
        'importation_of_girls'
    ]

    df[crime_cols] = df[crime_cols].fillna(0)
    df['total_crimes'] = df[crime_cols].sum(axis=1)

    # Risk Index (0–10 scale)
    df['risk_index'] = (df['total_crimes'] / df['total_crimes'].max()) * 10

    return df
# utils.py
import numpy as np

CITIES = {
    # Tier 1 - Metropolitan Cities
    "Mumbai": (18.85, 19.35, 72.75, 73.10),
    "Delhi": (28.40, 28.90, 76.85, 77.35),
    "Bengaluru": (12.85, 13.15, 77.45, 77.75),
    "Chennai": (12.90, 13.20, 80.10, 80.35),
    "Hyderabad": (17.20, 17.60, 78.25, 78.60),
    "Kolkata": (22.45, 22.75, 88.25, 88.45),
    # Tier 2 - Major Cities
    "Pune": (18.40, 18.70, 73.70, 74.00),
    "Ahmedabad": (22.90, 23.20, 72.45, 72.75),
    "Jaipur": (26.80, 27.05, 75.65, 75.90),
    "Lucknow": (26.75, 27.05, 80.85, 81.10),
    "Indore": (22.65, 22.80, 75.75, 76.00),
    "Nagpur": (21.05, 21.25, 78.95, 79.20),
    "Patna": (25.55, 25.65, 85.05, 85.25),
    "Surat": (21.10, 21.30, 72.70, 72.90),
    # Tier 2 - Additional Major Cities
    "Bhopal": (23.10, 23.30, 77.35, 77.55),
    "Chandigarh": (30.65, 30.80, 76.65, 76.85),
    "Coimbatore": (11.00, 11.20, 76.90, 77.10),
    "Vadodara": (22.25, 22.40, 73.10, 73.30),
    "Ghaziabad": (28.60, 28.75, 77.35, 77.55),
    "Ludhiana": (30.85, 31.00, 75.75, 75.95),
    "Kochi": (9.90, 10.10, 76.20, 76.40),
    "Visakhapatnam": (17.60, 17.80, 83.20, 83.40),
    "Srinagar": (34.05, 34.25, 75.50, 75.70),
    "Thiruvananthapuram": (8.45, 8.65, 76.85, 77.05),
    # Tier 3 - Metropolitan Areas
    "Kanpur": (26.40, 26.60, 80.25, 80.45),
    "Meerut": (28.95, 29.15, 77.65, 77.85),
    "Amritsar": (31.60, 31.75, 74.80, 75.00),
    "Allahabad": (25.35, 25.55, 81.75, 81.95),
    "Ranchi": (23.30, 23.50, 85.25, 85.45),
    "Guwahati": (26.10, 26.30, 91.65, 91.85),
    "Raipur": (21.15, 21.35, 81.60, 81.80),
    "Mysuru": (12.25, 12.45, 76.55, 76.75),
    "Nashik": (19.95, 20.15, 73.75, 73.95),
    "Rajkot": (22.25, 22.45, 70.75, 70.95),
    "Asansol": (23.65, 23.85, 86.95, 87.15),
    "Aurangabad": (19.85, 20.05, 75.25, 75.45),
    "Varanasi": (25.25, 25.45, 82.95, 83.15),
    "Pimpri-Chinchwad": (18.55, 18.75, 73.75, 73.95),
    "Vadodara": (22.25, 22.45, 73.10, 73.30),
    "Kalyan-Dombivali": (19.20, 19.40, 73.10, 73.30),
    "Thane": (19.15, 19.35, 72.95, 73.15),
    "Vijaywada": (16.50, 16.70, 80.60, 80.80),
    "Goa": (15.30, 15.50, 73.70, 73.90),
    "Hubballi": (15.30, 15.50, 75.10, 75.30),
    "Bhubaneswar": (20.20, 20.40, 85.80, 86.00),
    "Vadsar": (21.30, 21.50, 72.50, 72.70),
    "Navi Mumbai": (19.00, 19.20, 73.00, 73.20),
    "Solapur": (17.60, 17.80, 75.85, 76.05),
    "Moimul": (24.85, 25.05, 79.85, 80.05),
    "Gandhinagar": (23.15, 23.35, 72.55, 72.75),
    "Rohini": (28.75, 28.95, 77.00, 77.20),
    "Ankleswar": (21.60, 21.80, 72.95, 73.15),
}

def generate_coords(lat_min, lat_max, lon_min, lon_max, n):
    return (
        np.random.uniform(lat_min, lat_max, n),
        np.random.uniform(lon_min, lon_max, n),
    )

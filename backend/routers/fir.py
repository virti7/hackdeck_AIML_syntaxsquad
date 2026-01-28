from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import random
import uuid

router = APIRouter(prefix="/api/fir", tags=["FIR Intelligence"])

# --- Models ---

class FIRCreate(BaseModel):
    crime_type: str
    category: str # "Crime", "Accident", "Women Safety"
    police_station: str
    area: str
    description: Optional[str] = None

class FIRresponse(BaseModel):
    fir_id: str
    crime_type: str
    category: str
    police_station: str
    area: str
    severity: str # "CRITICAL", "HIGH", "MEDIUM", "LOW"
    created_at: str
    risk_score: int
    ai_reason: str

# --- In-Memory DB & Helper Logic ---

# Seed Data
_firs_db = [
    {
        "fir_id": "FIR-2024-001",
        "crime_type": "Theft",
        "category": "Crime",
        "police_station": "Andheri East",
        "area": "Marol Naka",
        "severity": "MEDIUM",
        "risk_score": 55,
        "ai_reason": "Repeated theft in commercial zone (Trend: +12%)",
        "created_at": (datetime.now()).isoformat()
    },
    {
        "fir_id": "FIR-2024-002",
        "crime_type": "Assault",
        "category": "Women Safety",
        "police_station": "Bandra West",
        "area": "Hill Road",
        "severity": "HIGH",
        "risk_score": 85,
        "ai_reason": "High-risk zone for women safety after 9 PM",
        "created_at": (datetime.now()).isoformat()
    },
    {
        "fir_id": "FIR-2024-003",
        "crime_type": "Traffic Accident",
        "category": "Accident",
        "police_station": "Dadar",
        "area": "Dadar Circle",
        "severity": "CRITICAL",
        "risk_score": 92,
        "ai_reason": "Blind spot detected + High traffic density",
        "created_at": (datetime.now()).isoformat()
    }
]

def _calculate_ai_metrics(fir: FIRCreate):
    """
    Simulates AI Rule Engine & Scoring
    """
    # 1. Base Severity Map
    severity_map = {
        "Murder": "CRITICAL",
        "Rape": "CRITICAL",
        "Armed Robbery": "CRITICAL",
        "Kidnapping": "CRITICAL",
        "Assault": "HIGH",
        "Burglary": "HIGH",
        "Drug Offense": "HIGH",
        "Theft": "MEDIUM",
        "Vandalism": "MEDIUM",
        "Harassment": "MEDIUM",
        "Traffic Accident": "HIGH",
        "Cybercrime": "LOW",
        "Fraud": "LOW",
        "Other": "LOW"
    }

    # 2. Determine Severity
    severity = severity_map.get(fir.crime_type, "MEDIUM")
    
    # 3. Calculate Risk Score (0-100)
    base_score = {
        "CRITICAL": 90,
        "HIGH": 75,
        "MEDIUM": 50,
        "LOW": 25
    }
    # Add random variance to simulate live data nuances
    risk_score = base_score.get(severity, 50) + random.randint(-5, 5)
    
    # 4. Generate AI Reason
    reasons = [
        f"Spike in {fir.crime_type} reports in {fir.area}",
        "Matches pattern of previous unresolved cases",
        f"High recurrence rate in {fir.police_station} jurisdiction",
        "Isolated incident but high severity profile",
        "Correlates with recent patrol gaps in this sector",
        "Social media sentiment indicates rising tension in area"
    ]
    
    if severity == "CRITICAL":
        ai_reason = f"URGENT: {fir.crime_type} is a Tier-1 offense. Immediate dispatch required."
    elif fir.category == "Women Safety":
        ai_reason = "High priority: Women safety incident in vulnerable zone."
    else:
        ai_reason = random.choice(reasons)

    return severity, risk_score, ai_reason

# --- Endpoints ---

@router.get("/")
def get_all_firs():
    # Return newest first
    return sorted(_firs_db, key=lambda x: x['created_at'], reverse=True)

@router.post("/", response_model=FIRresponse)
def register_fir(fir: FIRCreate):
    severity, risk_score, ai_reason = _calculate_ai_metrics(fir)
    
    new_fir = {
        "fir_id": f"FIR-{datetime.now().year}-{random.randint(1000,9999)}",
        "crime_type": fir.crime_type,
        "category": fir.category,
        "police_station": fir.police_station,
        "area": fir.area,
        "severity": severity,
        "risk_score": risk_score, # Normalized 0-100
        "ai_reason": ai_reason,
        "created_at": datetime.now().isoformat()
    }
    
    _firs_db.append(new_fir)
    return new_fir

@router.get("/metrics")
def get_fir_metrics():
    """
    Returns dashboard metrics
    """
    total = len(_firs_db)
    # Simulate "Last Hour" as a random subset of total for demo
    last_hour = random.randint(0, min(5, total)) 
    high_risk = sum(1 for f in _firs_db if f['severity'] in ['CRITICAL', 'HIGH'])
    
    # Simple Mode for most affected area
    areas = [f['area'] for f in _firs_db]
    most_affected = max(set(areas), key=areas.count) if areas else "N/A"
    
    return {
        "total_today": total + 120, # Faking 'Today's cumulative' for a fuller dashboard
        "last_hour": last_hour,
        "high_risk": high_risk,
        "most_affected_area": most_affected
    }

@router.get("/stations")
def get_station_stats():
    """
    Aggregates FIRs by Police Station
    """
    station_counts = {}
    
    for fir in _firs_db:
        ps = fir['police_station']
        if ps not in station_counts:
            station_counts[ps] = {"count": 0, "severity_sum": 0}
        
        station_counts[ps]['count'] += 1
        
        # Add weight for severity calculation
        w = {"CRITICAL": 4, "HIGH": 3, "MEDIUM": 2, "LOW": 1}
        station_counts[ps]['severity_sum'] += w.get(fir['severity'], 1)
        
    result = []
    for ps, data in station_counts.items():
        avg_sev = data['severity_sum'] / data['count'] if data['count'] > 0 else 0
        
        if avg_sev >= 3:
            risk = "HIGH"
        elif avg_sev >= 2:
            risk = "MEDIUM"
        else:
            risk = "LOW"
            
        result.append({
            "station": ps,
            "count": data['count'],
            "risk": risk
        })
        
    # Add dummy stations if list is short
    if len(result) < 3:
        result.extend([
            {"station": "Kurla Central", "count": 14, "risk": "HIGH"},
            {"station": "Juhu Tara", "count": 5, "risk": "LOW"},
            {"station": "Goregaon East", "count": 9, "risk": "MEDIUM"}
        ])
        
    return sorted(result, key=lambda x: x['count'], reverse=True)

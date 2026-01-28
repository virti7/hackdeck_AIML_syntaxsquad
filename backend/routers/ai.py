import google.generativeai as genai
from fastapi import APIRouter
import os
import json
import random
from utils import get_crime_data
from routers.accidents import load_accident_data

router = APIRouter(prefix="/api/ai", tags=["AI Intelligence"])

# Configure Gemini
# In production, use os.getenv("GEMINI_API_KEY")
API_KEY = "AIzaSyD84Kg1ML67fIahtDZe8SRYM2eqQC0Knd0"
genai.configure(api_key=API_KEY)

# Use the lighter model for speed if available, or standard 1.5-flash
model = genai.GenerativeModel('gemini-1.5-flash')

@router.get("/live-insights")
def get_live_insights():
    try:
        # 1. Get Context Data (Real Data)
        crime_df = get_crime_data()
        acc_df = load_accident_data()
        
        # Take a random sample to ensure variety in analysis
        crime_sample = crime_df.sample(min(10, len(crime_sample))).to_dict(orient='records') if not crime_df.empty else []
        acc_sample = acc_df.sample(min(5, len(acc_df))).to_dict(orient='records') if not acc_df.empty else []
        
        # 2. Construct Prompt
        prompt = f"""
        You are an advanced AI Police Intelligence Analyst. 
        Analyze the following sample of recent incidents (Crimes and Accidents) from the city database.
        
        CRIME DATA SAMPLE:
        {json.dumps(crime_sample, default=str)}
        
        ACCIDENT DATA SAMPLE:
        {json.dumps(acc_sample, default=str)}
        
        Task: 
        Generate 2 "Live Insights" for the Command Center Dashboard.
        These must be URGENT, ACTIONABLE, and based on patterns you see (or reasonable extrapolations) in the data.
        
        Since this is a demo, if the data is sparse, simulate a realistic scenario based on the cities present.
        
        Format your response as a raw JSON array (NO MARKDOWN BLOCK) with the following structure:
        [
            {{
                "title": "Short Alert Title (e.g. Surge in [Crime] at [Location])",
                "insight": "One sentence explanation of the pattern detected.",
                "confidence": 85 (integer between 70-98),
                "factors": ["Factor 1", "Factor 2", "Factor 3"],
                "action": "Specific recommended police action."
            }},
            ...
        ]
        
        Make sure the insights differ slightly each time this prompt is run. 
        Focus on specific locations found in the data (e.g. {crime_sample[0].get('area', 'Downtown') if crime_sample else 'Downtown'}).
        """
        
        # 3. Call Gemini
        response = model.generate_content(prompt)
        text = response.text.replace('```json', '').replace('```', '').strip()
        
        # 4. Parse
        insights = json.loads(text)
        return insights
        
    except Exception as e:
        print(f"AI Generation Error: {e}")
        # Fallback if AI fails or quota exceeded
        return [
            {
                "title": "AI Offline: Using Static Analysis",
                "insight": "Unable to connect to Gemini AI network. Showing cached patterns.",
                "confidence": 75,
                "factors": ["Network Latency", "API Quota Limit"],
                "action": "Check system connection and retry."
            },
            {
                "title": "Backup Alert: Patrol Gap",
                "insight": "Routine analysis shows gaps coverage in Sector 4.",
                "confidence": 60,
                "factors": ["Shift Change", "Vehicle Maintenance"],
                "action": "Redeploy Unit 404 to Sector 4."
            }
        ]

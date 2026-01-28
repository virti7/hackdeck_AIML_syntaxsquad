import pandas as pd
try:
    print("--- INDIA CSV ---")
    df = pd.read_csv('backend/crime_dataset_india.csv', nrows=1)
    cols = list(df.columns)
    print("ALL_COLS:", cols)
    
    print("\n--- CONCAT CSV ---")
    df2 = pd.read_csv('backend/crime_police_analysis_CONCAT.csv', nrows=1)
    print("ALL_COLS:", list(df2.columns))
except Exception as e:
    print(e)
